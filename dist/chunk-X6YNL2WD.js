// src/card-name.js
var BETA = typeof ORIGAMI_BETA !== "undefined" && ORIGAMI_BETA === true;
var CARD_NAME = BETA ? "origami-weather-beta" : "origami-weather";
var CARD_TITLE = BETA ? "Origami Weather (beta)" : "Origami Weather";
var EDITOR_NAME = `${CARD_NAME}-editor`;

export {
  CARD_NAME,
  CARD_TITLE,
  EDITOR_NAME
};
