/** lines.js - the line makers the door scripts and nicknames share */

export const SELF = text => ({ speaker: 'Mikkel', kind: 'self', text });
export const AMB = (speaker, text) => ({ speaker, kind: 'ambient', text });
export const HINT = text => ({ speaker: 'Stefy', kind: 'hint', text });