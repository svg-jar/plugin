import SpriteIcon from './simple.svg';
import createSpriteIcon from './simple.svg?target=dom';
import InlineIcon from './with-dimensions.svg?unsafe-inline';
import createInlineIcon from './with-dimensions.svg?unsafe-inline&target=dom';
import iconUrl from './simple.svg?file&target=dom';

console.log(SpriteIcon, createSpriteIcon, InlineIcon, createInlineIcon, iconUrl);
