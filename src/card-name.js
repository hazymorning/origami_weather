const BETA = typeof ORIGAMI_BETA !== 'undefined' && ORIGAMI_BETA === true;
export const CARD_NAME = BETA ? 'origami-weather-beta' : 'origami-weather';
export const CARD_TITLE = BETA ? 'Origami Weather (beta)' : 'Origami Weather';
export const EDITOR_NAME = `${CARD_NAME}-editor`;
