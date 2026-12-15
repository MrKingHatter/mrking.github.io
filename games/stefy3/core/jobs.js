/** jobs.js - jobs as data: open steps, the right outcome, and a refusal line for the wrong owner or the wrong place */
import { rebuildMask, sameRef } from './model.js';

const refOfPlace = (id, m) => (m.zones.has(id) ? { type: 'zone', id } : m.people.has(id) ? { type: 'person', id } :
  id === 'mikkel' ? { type: 'mikkel', id: 'M' } : { type: 'obj', id });

export class Jobs {
  constructor(g, day) {
    this.g = g;
    this.day = day;
    this.list = day.jobs.map(j => ({ ...j, state: 'hidden', stepIx: 0, steps: j.steps.map(s => ({ ...s, done: false })) }));
    this.progressT = 0;
    this.maxOpen = 0;
    this.log = [];
  }

  get(id) {
    return this.list.find(j => j.id === id);
  }

  openJob(id) {
    const j = this.get(id);
    if (!j || j.state !== 'hidden') return;
    j.state = 'open';
    this.maxOpen = Math.max(this.maxOpen, this.list.filter(x => x.state === 'open').length);
    this.log.push({ t: this.g.t, ev: 'open', job: id });
    this.g.onJobOpen?.(j);
  }

  openJobs() {
    return this.list.filter(j => j.state === 'open');
  }

  /** The next undone step of an open job. */
  nextStep(job) {
    return job.steps.find(s => !s.done) || null;
  }

  /**
   * What a pair (or a use when thing is null) by `who` on `place` would do now.
   * @returns {{ type: 'step'|'refuse'|'none', job?, step?, line? }}
   */
  evaluate(who, thing, placeRef) {
    const out = this._evaluate(who, thing, placeRef);
    // either of them on who came with a guest (Ollie, the Dutch husband) is on that guest (playtest 2: Joel yes, Ollie no;
    // playtest 4: Pingu handed to Ollie is Pingu back with them)
    const lead = out.type === 'none' && placeRef?.type === 'person' && this.g.m.people.get(placeRef.id)?.follows;
    return lead ? this._evaluate(who, thing, { type: 'person', id: lead }) : out;
  }

  _evaluate(who, thing, placeRef) {
    const out = this._evaluateIn(this.openJobs(), who, thing, placeRef);
    if (out.type !== 'none' || !thing) return out;
    // a thing in hand works at its place at once, also before its job's beat opened it (playtest 4, 4.8: the pillow before
    // the pegs): completeStep opens the job first
    const early = this._evaluateIn(this.list.filter(j => j.state === 'hidden'), who, thing, placeRef);
    return early.type === 'step' ? early : { type: 'none' };
  }

  /** A step's place, or for a guest's step also the pitch she placed them on (4.1: Liiv's tent bag to Liiv or her pitch). */
  _placeMatch(stepRef, placeRef) {
    if (sameRef(stepRef, placeRef)) return true;
    return stepRef.type === 'person' && placeRef?.type === 'zone' && !!placeRef.id && this.g.checkins?.[stepRef.id] === placeRef.id;
  }

  _evaluateIn(jobs, who, thing, placeRef) {
    const m = this.g.m;
    for (const job of jobs) {
      // a job of either order: the step that wants this thing (blind L1-10: his rose for the small table found the flytrap's step)
      const step = (job.anyOrder && thing && job.steps.find(s => !s.done && s.thing === thing)) || this.nextStep(job);
      if (!step) continue;
      const stepRef = refOfPlace(step.place, m);
      const placeMatch = this._placeMatch(stepRef, placeRef);
      const thingMatch = (step.thing || null) === (thing || null);
      if (placeMatch && thingMatch) {
        // one rule for who does what: a thing carried to its place is a put either of them may do (her guanciale to the
        // stove); a step done at a place (his nailing, her talk) is its owner's alone; the other gets a refusal line
        if (step.who === who || step.kind === 'pair') return { type: 'step', job, step };
        return { type: 'refuse', job, line: who === 'S' ? 'w_his' : 'w_right_S' };
      }
      // her on his job's place, even without the thing: his job, she says so
      if (who === 'S' && placeMatch && job.wrong?.S && step.who === 'M') return { type: 'refuse', job, line: 'w_his' };
      for (const p of job.wrong?.pairs || []) {
        if (p.thing === thing && sameRef(refOfPlace(p.place, m), placeRef)) return { type: 'refuse', job, line: p.refuse || 'w_notthere' };
      }
    }
    return { type: 'none' };
  }

  /** The line `who` says when an open job's thing is put on another place than its own (the job's `elsewhere`), else null. */
  elsewhere(who, thing) {
    if (!thing) return null;
    const job = this.openJobs().find(j => this.nextStep(j)?.thing === thing && j.elsewhere?.[who]);
    return job ? job.elsewhere[who] : null;
  }

  /** The line `who` says on bringing a job's thing to its place before its turn (the job's `early`), else null. */
  early(who, thing, placeRef) {
    if (!thing || !placeRef) return null;
    const job = this.openJobs().find(j => j.early?.[who] && j.steps.some(s => !s.done && s.thing === thing && s.place === placeRef.id) &&
      this.nextStep(j)?.thing !== thing);
    return job ? job.early[who] : null;
  }

  /** Marks a step done; finishes the job when it was the last one. */
  completeStep(job, step) {
    // a step done before its job's beat (a thing in hand at its place) opens the job as it is done
    if (job.state === 'hidden') this.openJob(job.id);
    step.done = true;
    this.progressT = this.g.t;
    this.log.push({ t: this.g.t, ev: 'step', job: job.id });
    this.g.onStepDone?.(job, step);
    if (job.steps.every(s => s.done)) this.finish(job);
  }

  finish(job) {
    const g = this.g;
    job.state = 'done';
    g.m.done.add(job.id);
    for (const b of job.builds || []) g.m.built.add(b);
    this.log.push({ t: g.t, ev: 'done', job: job.id });
    g.onJobDone?.(job);
    rebuildMask(g.m);
    g.save?.('job');
  }

}

export { refOfPlace };
