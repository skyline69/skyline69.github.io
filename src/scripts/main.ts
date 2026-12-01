import { initEye } from '../lib/client/eye';
import { initHanging } from '../lib/client/hanging';
import { initLangHint } from '../lib/client/lang-hint';
import { initLangMenu } from '../lib/client/lang-menu';
import { initLight } from '../lib/client/light';
import { initNight } from '../lib/client/night/layer';
import { initReach } from '../lib/client/reach';

// ── Client entry ──
initLight();
initLangMenu();
initLangHint();
initHanging();
initEye();
initReach();
initNight();
