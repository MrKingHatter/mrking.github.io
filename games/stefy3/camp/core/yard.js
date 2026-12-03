/** yard.js - the controls yard's features (one of each later control), in the order they get the keys */
import { gatherFeature } from './gather.js';
import { carryFeature } from './carry.js';
import { fightFeature } from './fights.js';
import { windFeature } from './weather.js';
import { torchFeature } from './torch.js';
import { checkinFeature } from './checkin.js';
import { cookingFeature } from '../scenes/cooking.js';
import { YARD_MAP } from '../data/yard.js';

export function yardFeatures() {
  return [fightFeature(), carryFeature(), gatherFeature(), windFeature(), checkinFeature(), cookingFeature(), torchFeature(YARD_MAP.DARK)];
}
