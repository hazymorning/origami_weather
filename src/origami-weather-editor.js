import { LitElement, html, css } from "lit";
import { LAYOUT_PRESETS, instantiatePreset } from "./layout-presets.js";
import { localize, localizeTemplate } from "./localize.js";
import { EDITOR_NAME } from "./card-name.js";
const LABELS = Object.freeze({
    weather_entity: "", sun_entity: "Sun entity",
    sun_size: "Sun diameter", moon_size: "Moon diameter", sun_moon_x: "Horizontal position", sun_moon_y: "Vertical position",
    color_mode: "Light / dark mode", card_height: "Card height",
    background_mode: "Card background",
    card_padding: "Card padding", card_offset: "Card offset", card_tap_action: "Tap action",
    weather_image_path: "Light mode folder", weather_image_path_dark: "Dark mode folder", weather_image_type: "File type",
    button_text_size: "Text size",
    button_style: "Button style", button_container_columns: "Columns",
    button_padding: "Button padding",
    button_container_padding: "Inner padding", button_container_margin: "Outer offset", button_container_gap: "Button gap", button_gap: "Element gap", button_icon_size: "Icon size",
    button_container_grouped: "Shared background", button_container_separator: "Divider",
    button_icon_background: "Icon background", button_icon_padding: "Icon padding",
    content_align: "Content alignment", content_direction: "Content direction", button_container_width: "Container width",
    icon_path: "SVG icon folder", css: "",
    bg_brightness: "Background brightness", bg_saturation: "Color intensity", bg_blur: "Background blur", bg_blend: "Blend with dashboard",
});
const BUTTON_LABELS = Object.freeze({ entity: "", tap_action: "Tap action" });
const KEY_ORDER = Object.freeze([
    "type", "name", "entity", "weather_entity",
    "sun_entity", "sun_enabled", "moon_enabled", "sun_size", "moon_size", "sun_moon_x", "sun_moon_y",
    "color_mode", "dark_theme_adaptation", "card_height", "card_padding",
    "background_mode", "background_color", "background_color_dark", "background_threshold_entity", "background_threshold_attribute", "background_thresholds",
    "weather_image_path", "weather_image_path_dark", "weather_image_type", "weather_image_front",
    "gradient", "gradient_type", "gradient_angle", "gradient_x", "gradient_y", "gradient_color_1", "gradient_color_2", "gradient_stop_1", "gradient_stop_2",
    "card_tap_action", "visibility_fade", "remember_switches", "card_offset",
    "card_frame", "full_width", "full_width_margin", "edge_fade", "edge_fade_size", "shadow", "shadow_color",
    "icon_path",
    "bg_brightness", "bg_saturation", "bg_blur", "bg_blend",
    "animations", "background_haze", "precipitation_effects", "precipitation_speed", "cloud_effects", "cloud_image_path", "mist_effects", "mist_density", "mist_size", "night_sky_effects", "bird_effects", "bird_density", "balloon_effects", "balloon_density", "plane_effects", "plane_density",
    "button_containers"]);
const CARD_THRESHOLD_KEYS = Object.freeze(["background_thresholds", "background_threshold_entity", "background_threshold_attribute"]);
const nameFirst = (o) => { const n = typeof o.name === "string" ? o.name.trim() : ""; const { name, ...rest } = o; return n ? { name: n, ...rest } : rest; };
const buttonStyle = (v) => { const s = (v || "").toString().toLowerCase(); return s === "vertical" || s === "split" ? s : "inline"; };
const DISPLAY_DEFAULTS = Object.freeze({
    color_mode: "sun", sun_entity: "sun.sun", background_mode: "default",
    sun_size: 80, moon_size: 80, sun_moon_x: 50,
    bg_brightness: 1.0, bg_saturation: 1.0, bg_blur: 0, bg_blend: 0, gradient_angle: 180, gradient_x: 50, gradient_y: 50, gradient_stop_1: 0, gradient_stop_2: 100,
    precipitation_speed: 1, mist_density: 1, mist_size: 1, bird_density: 1, balloon_density: 1, plane_density: 1, weather_image_type: ""});
const LAYER_STOPS = Object.freeze([
    { value: "sky", label: "Behind the sun, the moon, the stars and the weather" },
    { value: "back", label: "Behind clouds, mist, rain, snow, birds and planes" },
    { value: "middle", label: "In front of planes, mist and clouds, behind birds, rain and snow" },
    { value: "base", label: "In front of the weather, behind other containers" },
    { value: "front", label: "In front of everything" }]);
const OPT = Object.freeze({
    visual_mode: [
        { value: "images", label: "Custom images" },
        { value: "default", label: "Default" }, { value: "card", label: "Home Assistant card" },
        { value: "color", label: "Custom color" }, { value: "none", label: "No background" }],
    weather_image_type: [{ value: "", label: "Automatic (default)" }, ...["webp", "png", "jpg", "jpeg", "gif", "svg", "mp4"].map(value => ({ value, label: value.toUpperCase() }))],
    color_mode: [
        { value: "sun",   label: "Follow the sun" }, { value: "theme", label: "Follow my theme" },
        { value: "dark",  label: "Always dark" }, { value: "light", label: "Always light" }], button_overflow: [
        { value: "ellipsis", label: "Ellipsis (…)" }, { value: "marquee", label: "Scrolling text" }, { value: "clip", label: "Clip" }, { value: "wrap", label: "Wrap" }], button_container_layout: [
        { value: "wrap",              label: "Flex" }, { value: "grid",              label: "Grid" },
        { value: "horizontal-scroll", label: "Scroll X" }, { value: "vertical-scroll",   label: "Scroll Y" }], button_container_flow: [
        { value: "flow",  label: "Flow" }, { value: "fixed", label: "Fixed" }], button_container_align: [
        { value: "start",  label: "Left|start" }, { value: "center", label: "Center" }, { value: "end",    label: "Right|end" }, { value: "spread", label: "Spread" }],
    justify_content: [
        { value: "", label: "Left (default)|start" }, { value: "center", label: "Center" }, { value: "end", label: "Right|end" },
        { value: "between", label: "Space between" }, { value: "around", label: "Space around" }, { value: "evenly", label: "Space evenly" }],
    justify_content_column: [
        { value: "", label: "Top (default)" }, { value: "center", label: "Center" }, { value: "end", label: "Bottom" },
        { value: "between", label: "Space between" }, { value: "around", label: "Space around" }, { value: "evenly", label: "Space evenly" }],
    align_items_row: [
        { value: "", label: "Full width (default)" }, { value: "start", label: "Left|start" },
        { value: "center", label: "Center" }, { value: "end", label: "Right|end" }],
    align_items: [
        { value: "", label: "Center (default)" }, { value: "start", label: "Top" }, { value: "end", label: "Bottom" },
        { value: "stretch", label: "Stretch" }, { value: "baseline", label: "Baseline" }],
    content_align: [
        { value: "", label: "Top (default)" }, { value: "end", label: "Bottom" },
        { value: "center", label: "Center" }, { value: "between", label: "Space between" },
        { value: "around", label: "Space around" }, { value: "evenly", label: "Space evenly" }],
    content_direction: [
        { value: "column", label: "Column (stacked)" }, { value: "row", label: "Row (side by side)" }]});
const FC_ATTRIBUTES = Object.freeze([
    { value: "condition",                  label: "Condition" }, { value: "temperature",                label: "Temperature (high)" },
    { value: "templow",                    label: "Temperature (low)" }, { value: "precipitation_probability",  label: "Rain probability" },
    { value: "precipitation",              label: "Precipitation" }, { value: "humidity",                   label: "Humidity" },
    { value: "wind_speed",                 label: "Wind speed" }, { value: "wind_bearing",               label: "Wind bearing" },
    { value: "pressure",                   label: "Pressure" }, { value: "cloud_coverage",             label: "Cloud coverage" }, { value: "uv_index",                   label: "UV index" }]);
const FC_TEXT_ATTRIBUTES = Object.freeze([{ value: "datetime", label: "Time label" }, ...FC_ATTRIBUTES]);
class WeatherCardEditor extends LitElement {
    static get properties() {
        return {
            _config: { type: Object, state: true },
            _expandedCard: { type: Number, state: true }, _expandedButton: { type: Number, state: true },
            _expandedContainer: { type: Number, state: true }, _openPanel: { type: String, state: true },};}
    constructor() {
        super();
        this.addEventListener("keydown", (e) => { const t = e.composedPath()[0]; if (e.key === "Enter" && t instanceof HTMLInputElement && t.getRootNode() === this.shadowRoot) t.blur(); });}
    set hass(val) {
        const old = this._hass; this._hass = val;
        if (!old && val) {
            this.requestUpdate();
        } else if (old && val) {
            if (!this._hassThrottle) {
                this._hassThrottle = true;
                setTimeout(() => { this._hassThrottle = false; this._requestUpdateIfIdle(); }, 2000);}}}
    _isEditing() {
        const el = this.shadowRoot && this.shadowRoot.activeElement;
        if (!el) return false;
        const tag = el.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA") {
            const t = (el.getAttribute("type") || "text").toLowerCase();
            return t === "text" || t === "number" || t === "range";
        }
        return false;
    }
    _requestUpdateIfIdle() {
        if (!this._isEditing()) this.requestUpdate();
    }
    get hass() { return this._hass; }
    _t(key, vars) { return localize(this._hass, key, vars); }
    _options(list) { return list.map((o) => ({ ...o, label: this._t(o.label) })); }
    _attrName(entityId, attribute, forecast) {
        const fc = forecast && FC_TEXT_ATTRIBUTES.find((o) => o.value === attribute);
        if (fc) return this._t(fc.label);
        const st = this._hass && this._hass.states[entityId];
        return (st && this._hass.formatEntityAttributeName(st, attribute)) || attribute;
    }
    static get styles() {
        return css`
            :host {
                --origami-e-s1: 4px; --origami-e-s2: 8px; --origami-e-s3: 12px; --origami-e-s4: 16px; --origami-e-r-box: 10px; --origami-e-r-ctrl: 8px; --origami-e-r-inline: 6px;
                --origami-e-f-meta: 12px; --origami-e-f-label: 13px; --origami-e-f-body: 14px; --origami-e-f-header: 15px;
                --origami-e-t: 150ms ease;
                --mdc-text-field-fill-color: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
                --mdc-typography-subtitle1-font-size: var(--origami-e-f-label); --mdc-typography-subtitle1-font-weight: 400;
                --mdc-typography-body2-font-size: var(--origami-e-f-meta);
                display: block;}
            /* Spacing */
            ha-form { display: block; }
            ha-expansion-panel {
                display: block; margin-top: var(--origami-e-s3); --ha-card-border-radius: var(--origami-e-r-box);
                & ha-form { margin-top: var(--origami-e-s2); }}
            ha-form + ha-form { margin-top: var(--origami-e-s1); }
            .settings-group > * + *,
            .disclosure-body > * + * { margin-top: var(--origami-e-s2); }
            .settings-group > :first-child,
            .disclosure-body > :first-child { margin-top: 0; }
            .settings-group > .settings-group-label + *,
            .settings-group > .section-title + *,
            .disclosure-body > .settings-group-label + *,
            .disclosure-body > .section-title + *,
            .vcb > .settings-group-label + *,
            .vcb-section-body > .settings-group-label + *,
            .vcb .settings-group-label + * { margin-top: 0; }
            .settings-group > .settings-group-label:first-child,
            .settings-group > .section-title:first-child,
            .disclosure-body > .settings-group-label:first-child,
            .disclosure-body > .section-title:first-child,
            .vcb > .settings-group-label:first-child,
            .vcb-section-body > .settings-group-label:first-child,
            .free-pos-layout > div > .settings-group-label:first-child,
            .field-group > .field-group-label:first-child { padding-top: 0; }
            /* Panel headers */
            .panel-header {
                display: flex; align-items: center; gap: var(--origami-e-s2);
                font-size: var(--origami-e-f-header); font-weight: 500; color: var(--primary-text-color);
                & ha-icon { --mdc-icon-size: 20px; color: var(--secondary-text-color); }}
            .preset-grid {
                display: flex; flex-direction: column; gap: var(--origami-e-s2);}
            .preset-card {
                display: flex; align-items: center; gap: var(--origami-e-s3); width: 100%; box-sizing: border-box;
                padding-block: var(--origami-e-s3); padding-inline: var(--origami-e-s3) var(--origami-e-s4); border: 1px solid transparent;
                background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07); border-radius: var(--origami-e-r-box);
                cursor: pointer; text-align: start; font: inherit; transition: border-color var(--origami-e-t), background var(--origami-e-t);
                &:hover { border-color: var(--primary-color); background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.1); }
                & .preset-icon {
                    flex: none; display: grid; place-items: center; width: 40px; height: 40px;
                    border-radius: var(--origami-e-r-ctrl); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.12);
                    & ha-icon { --mdc-icon-size: 22px; color: var(--primary-color); }}
                & .preset-text { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
                & .preset-name { font-size: var(--origami-e-f-body); font-weight: 500; color: var(--primary-text-color); }
                & .preset-desc { font-size: var(--origami-e-f-meta); color: var(--secondary-text-color); line-height: 1.35; }}
            /* Shared backgrounds */
            .info, .card-row, details.disclosure {
                background: var(--secondary-background-color); border-radius: var(--origami-e-r-box);}
            details.disclosure details.disclosure,
            details.disclosure .card-row {
                background: linear-gradient(rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.05), rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.05)), var(--secondary-background-color);}
            .disclosure-body > :last-child { margin-bottom: 0; }
            /* Info blocks */
            .info {
                padding: var(--origami-e-s3) var(--origami-e-s4); margin: 0 0 var(--origami-e-s3) 0;
                font-size: var(--origami-e-f-label); line-height: 1.5; color: var(--secondary-text-color);
                & b { color: var(--primary-text-color); font-weight: 500; }
                & code { background: var(--primary-background-color); padding: 1px 6px; border-radius: 4px; font-size: var(--origami-e-f-meta); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }}
            /* Grid layouts */
            .card-size-row {
                display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: var(--origami-e-s2); }
            /* Composite field groups */
            .composite-grid-4 input {
                flex: 1; min-width: 120px; padding: var(--origami-e-s2) var(--origami-e-s3);
                border: 1px solid transparent; background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07);
                color: var(--primary-text-color); border-radius: var(--origami-e-r-ctrl);
                font-size: var(--origami-e-f-body); box-sizing: border-box; transition: border-color var(--origami-e-t);
                &:focus { outline: none; border-color: var(--primary-color); }}
            .composite-grid-4 {
                display: grid; grid-template-columns: repeat(4, 1fr); gap: var(--origami-e-s2);
                & label { display: flex; flex-direction: column; gap: var(--origami-e-s1); }
                & > label > span { margin-bottom: 0; padding-inline-start: 2px; }
                & input { flex: none; min-width: 0; width: 100%; }}
            /* Segmented controls */
            .segmented {
                display: flex; flex-wrap: wrap; width: 100%; background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07);
                border-radius: var(--origami-e-r-ctrl); padding: 0; gap: 1px; box-sizing: border-box;
                & button {
                    flex: 1 1 auto; min-width: 52px; padding: var(--origami-e-s2) var(--origami-e-s3); border: 0;
                    background: transparent; color: var(--primary-text-color); font-size: var(--origami-e-f-body);
                    cursor: pointer; transition: background var(--origami-e-t), color var(--origami-e-t);
                    text-align: center; border-radius: var(--origami-e-r-ctrl);
                    &:hover:not(.active) { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07); }
                    &.active { background: var(--primary-color); color: var(--text-primary-color, white); }}}
            .segmented.segmented-compact { & button { min-width: 0; padding: var(--origami-e-s2) var(--origami-e-s1); font-size: var(--origami-e-f-meta); } }
            /* Disclosure / details */
            details.disclosure {
                margin-top: var(--origami-e-s3); overflow: hidden;
                & > summary {
                    list-style: none; cursor: pointer; display: flex; align-items: center; gap: var(--origami-e-s2); padding: var(--origami-e-s3) var(--origami-e-s4);
                    font-size: var(--origami-e-f-label); font-weight: 500; color: var(--primary-text-color);
                    user-select: none; transition: background var(--origami-e-t);
                    &::-webkit-details-marker { display: none; }
                    &:hover { background: var(--divider-color); }
                    & ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
                    & .chevron { transition: transform var(--origami-e-t); }}
                &[open] > summary .chevron { transform: rotate(90deg); }
                & > .disclosure-body { padding: var(--origami-e-s4) var(--origami-e-s4) var(--origami-e-s3) var(--origami-e-s4); }}
            details.sub-disclosure {
                border-top: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
                & > summary {
                    list-style: none; cursor: pointer; display: flex; align-items: center; gap: var(--origami-e-s2); padding: 8px 0 2px;
                    font-size: var(--origami-e-f-label); font-weight: 500; color: var(--primary-text-color);
                    user-select: none; transition: background var(--origami-e-t);
                    &::-webkit-details-marker { display: none; }
                    & ha-icon { --mdc-icon-size: 16px; color: var(--secondary-text-color); }
                    & .chevron { transition: transform var(--origami-e-t); }}
                &[open] > summary .chevron { transform: rotate(90deg); }
                & > .disclosure-body { padding: var(--origami-e-s2) 0 var(--origami-e-s3); }}
            /* Card rows (cards editor) */
            .card-row {
                margin-bottom: var(--origami-e-s2); overflow: hidden;
                & .card-row-head {
                    display: flex; align-items: center; gap: var(--origami-e-s2);
                    padding: var(--origami-e-s3) var(--origami-e-s4); cursor: pointer; user-select: none;
                    transition: background var(--origami-e-t);
                    &:hover { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.05); }
                    & > .chevron { --mdc-icon-size: 20px; color: var(--secondary-text-color); transition: transform var(--origami-e-t); }}
                &.expanded .card-row-head > .chevron { transform: rotate(90deg); }
                & .card-row-title {
                    flex: 1; min-width: 0; font-size: var(--origami-e-f-body); font-weight: 500; color: var(--primary-text-color);
                    display: flex; flex-direction: column; gap: 1px; overflow: hidden;
                    & > span { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
                    & .row-title-meta {
                        font-size: var(--origami-e-f-meta); font-weight: 400; color: var(--secondary-text-color); line-height: 1.25; }
                    & .row-title-main { line-height: 1.3; }}
                & .card-row-actions {
                    display: flex; gap: 2px;
                    & button {
                        width: 32px; height: 32px; border: 0; background: transparent;
                        color: var(--secondary-text-color); border-radius: var(--origami-e-r-inline);
                        cursor: pointer; display: flex; align-items: center; justify-content: center;
                        transition: background var(--origami-e-t), color var(--origami-e-t);
                        &:hover:not(:disabled) { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07); color: var(--primary-text-color); }
                        &:disabled { opacity: 0.3; cursor: not-allowed; }}
                    & ha-icon { --mdc-icon-size: 18px; }}
                & .card-row-body { padding: var(--origami-e-s3) var(--origami-e-s4) var(--origami-e-s4); background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.03); }}
            /* Add buttons */
            .add-card-btn, .add-button-btn {
                display: flex; align-items: center; justify-content: center; gap: var(--origami-e-s2);
                width: 100%; padding: var(--origami-e-s3); border: 1.5px solid rgba(var(--rgb-primary-color, 0, 120, 212), 0.4);
                background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.06); color: var(--primary-color); border-radius: var(--origami-e-r-box);
                font-size: var(--origami-e-f-body); font-weight: 500; cursor: pointer; transition: background var(--origami-e-t), border-color var(--origami-e-t);
                &:hover { background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.12); border-color: var(--primary-color); }
                & ha-icon { --mdc-icon-size: 20px; }}
            .sensor-list { margin-top: 0; &:empty { display: none; } }
            .card-row-body > .css-field { margin-bottom: var(--origami-e-s3); }
            /* Compact fields */
            .compact-fields {
                display: grid; grid-template-columns: 1fr 1fr; gap: var(--origami-e-s2); margin: var(--origami-e-s3) 0;}
            .compact-field {
                display: flex; flex-direction: column; gap: var(--origami-e-s1);
                & .compact-field-label { margin-bottom: 0; }
                & input { width: 100%; min-width: 0; box-sizing: border-box; }
                & input {
                    padding: var(--origami-e-s2) var(--origami-e-s3); border: 1px solid transparent;
                    background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07); color: var(--primary-text-color);
                    border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-body); transition: border-color var(--origami-e-t);
                    &:focus { outline: none; border-color: var(--primary-color); }}}
            .compact-field .card-height-value { margin-top: 3px; }
            /* Toggle groups */
            .toggle-group {
                background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06);
                border-radius: var(--origami-e-r-box); overflow: hidden; margin: var(--origami-e-s2) 0;}
            .toggle-row {
                display: flex; align-items: center; justify-content: space-between; gap: var(--origami-e-s3); padding: 10px var(--origami-e-s2) 10px var(--origami-e-s3);
                cursor: pointer; box-sizing: border-box;
                & + .toggle-row { border-top: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06); }
                & > span { font-size: var(--origami-e-f-body); color: var(--primary-text-color); }
                & ha-switch { flex-shrink: 0; margin: 0; padding: 0;
                    --ha-switch-background-color: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.12);
                    --ha-switch-thumb-background-color: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.35);
                    --ha-switch-border-color: transparent;
                    --ha-switch-thumb-border-color: transparent;
                    --ha-switch-checked-border-color: transparent;
                    --ha-switch-checked-thumb-border-color: transparent;
                    --ha-switch-checked-background-color: var(--primary-color);
                    --ha-switch-checked-thumb-background-color: var(--text-primary-color, #fff); }}
            .toggle-sub { padding: 0 var(--origami-e-s2) var(--origami-e-s3) var(--origami-e-s3); & .wbk-slider { padding: 0; background: none; } }
            .toggle-sub + .toggle-row { border-top: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06); }
            .fc-box {
                margin: var(--origami-e-s3) 0; padding: var(--origami-e-s3) var(--origami-e-s4); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.08);
                border: 1px solid rgba(var(--rgb-primary-color, 0, 120, 212), 0.18);
                border-radius: var(--origami-e-r-box);}
            .fc-box ha-form { margin-top: var(--origami-e-s2); }
            /* Icon combo & weather icon */
            .icon-combo {
                display: flex; align-items: center; gap: var(--origami-e-s1);
                & ha-icon-picker { flex: 1; min-width: 0; }
                & .icon-weather-btn {
                    flex-shrink: 0; padding: var(--origami-e-s2) var(--origami-e-s3); border: 0;
                    border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-meta); cursor: pointer;
                    transition: background var(--origami-e-t), color var(--origami-e-t);
                    &.active { background: var(--primary-color); color: var(--text-primary-color, white); }
                    &:not(.active) { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.09); color: var(--primary-text-color); }
                    &:hover:not(.active) { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.16); }}}
            .weather-icon-active {
                display: flex; align-items: center; gap: var(--origami-e-s2); padding: var(--origami-e-s2) var(--origami-e-s3);
                background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.07); border: 1px solid rgba(var(--rgb-primary-color, 0, 120, 212), 0.18);
                border-radius: var(--origami-e-r-ctrl);}
            .weather-icon-active-text {
                flex: 1; display: flex; flex-direction: column; gap: 1px;
                & span:first-child { font-size: var(--origami-e-f-label); font-weight: 500; color: var(--primary-text-color); }}
            .weather-icon-active-sub { font-size: var(--origami-e-f-meta); color: var(--secondary-text-color); }
            .weather-icon-active .icon-weather-btn {
                flex-shrink: 0; padding: var(--origami-e-s1) var(--origami-e-s2); border: 0;
                border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-meta); cursor: pointer;
                background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.09); color: var(--primary-text-color);
                transition: background var(--origami-e-t);
                &:hover { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.16); }}
            /* Button type picker */
            .button-type-picker { display: grid; grid-template-columns: 1fr 1fr; gap: var(--origami-e-s2); margin: 0 0 var(--origami-e-s3) 0; }
            .button-type-btn { display: flex; align-items: center; gap: var(--origami-e-s2); padding: var(--origami-e-s2) var(--origami-e-s3); border: 1.5px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.12); border-radius: var(--origami-e-r-box); background: transparent; color: var(--primary-text-color); text-align: start; cursor: pointer; transition: border-color var(--origami-e-t), background var(--origami-e-t); &:hover { border-color: var(--primary-color); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.05); } &.active { border-color: var(--primary-color); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.08); } & .button-type-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); flex-shrink: 0; } & .button-type-icon.active-icon { color: var(--primary-color); } & .button-type-text { display: flex; flex-direction: column; gap: 1px; } & .button-type-name { font-size: var(--origami-e-f-label); font-weight: 500; line-height: 1.2; } & .button-type-desc { font-size: var(--origami-e-f-meta); color: var(--secondary-text-color); line-height: 1.2; } }
            /* CSS value fields */
            .css-field-row { display: grid; grid-template-columns: repeat(auto-fill, minmax(90px, 1fr)); gap: var(--origami-e-s2); margin-top: var(--origami-e-s2); }
            .css-field-row.cols-2 { grid-template-columns: 1fr 1fr; }
            .css-field { display: flex; flex-direction: column; gap: var(--origami-e-s1); & .css-field-label { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: flex; align-items: center; gap: 5px; margin-bottom: 0; } & input { width: 100%; box-sizing: border-box; height: 36px; padding: 0 10px; border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.18); background: var(--mdc-text-field-fill-color, rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06)); color: var(--primary-text-color); border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-body); font-family: inherit; transition: border-color var(--origami-e-t); &:focus { outline: none; border-color: var(--primary-color); } &::placeholder { color: var(--secondary-text-color); opacity: 0.7; } } }
            /* Overridden fields */
            .css-field.overridden > input { border-color: rgba(var(--rgb-primary-color, 0, 120, 212), 0.55); }
            .bound-mode { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; padding: 0; border: 0; border-radius: 50%; background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.10); color: var(--secondary-text-color); cursor: pointer; flex-shrink: 0; transition: background var(--origami-e-t), color var(--origami-e-t); }
            .bound-mode:hover { background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.20); }
            .bound-mode.active { background: var(--primary-color); color: var(--text-primary-color, #fff); }
            .bound-ref { display: flex; gap: var(--origami-e-s1); & select { flex: 1 1 0; min-width: 0; height: 36px; padding: 0 6px; border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.18); background: var(--mdc-text-field-fill-color, rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06)); color: var(--primary-text-color); border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-body); font-family: inherit; } }
            .revert-dot { width: 7px; height: 7px; padding: 0; border: 0; border-radius: 50%; background: var(--primary-color); cursor: pointer; flex-shrink: 0; opacity: 0.75; transition: opacity var(--origami-e-t), transform var(--origami-e-t); }
            .revert-dot:hover { opacity: 1; transform: scale(1.35); }
            /* Section headings */
            .settings-group { margin-top: var(--origami-e-s4); }
            .settings-group:first-child { margin-top: 0; }
            /* Unified label system */
            .settings-group-label,
            .section-title,
            .field-group-label {
                font-size: var(--origami-e-f-label); font-weight: 600; text-transform: none; letter-spacing: normal;
                color: var(--primary-text-color);
                margin: 0; padding: var(--origami-e-s3) 0 var(--origami-e-s1) 0;
                display: flex; align-items: center; gap: var(--origami-e-s1); line-height: 1.3;}
            .field-group-label { padding: 0; }
            .field-label,
            .compact-field-label,
            .css-field-label,
            .offset-field-label,
            .wbk-slider-label,
            .button-color-label,
            .button-color-opacity-label,
            .threshold-label,
            .vcb-section-title,
            .composite-grid-4 > label > span {
                font-size: var(--origami-e-f-label); font-weight: 500; text-transform: none; letter-spacing: normal;
                color: var(--primary-text-color); line-height: 1.3;
                margin: 0 0 var(--origami-e-s1) 0; padding-inline-start: 2px;}
            .field-group {
                background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.05);
                border-radius: var(--origami-e-r-box); padding: var(--origami-e-s3);
                margin-top: var(--origami-e-s2);}
            .field-group > .toggle-group:first-child { margin-top: 0; }
            .field-group > .toggle-group:last-child { margin-bottom: 0; }
            /* Button nudge strips */
            .button-nudge { display: flex; align-items: flex-start; gap: var(--origami-e-s2); padding: var(--origami-e-s2) var(--origami-e-s3); margin: var(--origami-e-s1) 0; border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-meta); color: var(--secondary-text-color); line-height: 1.5; & code { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08); padding: 0 4px; border-radius: 3px; } }
            .button-nudge.warning { background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.10); border: 1px solid rgba(var(--rgb-warning-color, 255, 152, 0), 0.25); }
            .button-nudge.info { background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.04); border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.09); }
            .button-nudge a { color: var(--primary-color); }
            /* Button color picker */
            .button-color-box { margin-top: var(--origami-e-s2); padding: var(--origami-e-s2) var(--origami-e-s3); border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.10); border-radius: var(--origami-e-r-ctrl); background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.03); }
            .button-color-row { display: flex; align-items: center; gap: var(--origami-e-s2); }
            .button-color-label { flex: 1; margin-bottom: 0; }
            .button-color-swatch { width: 36px; height: 28px; border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.18); border-radius: var(--origami-e-r-inline); padding: 1px 2px; background: none; cursor: pointer; flex-shrink: 0; }
            .button-color-clear { width: 24px; height: 24px; border: 0; border-radius: 50%; padding: 0; background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.08); color: var(--secondary-text-color); cursor: pointer; display: flex; align-items: center; justify-content: center; flex-shrink: 0; transition: background var(--origami-e-t); &:hover { background: rgba(var(--rgb-error-color, 211, 47, 47), 0.15); color: var(--error-color); } }
            .button-color-opacity-row { display: flex; align-items: center; gap: var(--origami-e-s2); margin-top: var(--origami-e-s2); }
            .button-color-opacity-label { white-space: nowrap; margin-bottom: 0; }
            .button-color-opacity { flex: 1; height: 4px; accent-color: var(--primary-color); cursor: pointer; }
            .button-color-opacity-val { font-size: 11px; color: var(--secondary-text-color); width: 32px; text-align: end; flex-shrink: 0; }
            /* Sliders */
            .wbk-slider {
                display: flex; flex-direction: column; gap: var(--origami-e-s1); padding: var(--origami-e-s3);
                background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.05);
                border-radius: var(--origami-e-r-box);}
            .wbk-slider-head { display: flex; align-items: center; justify-content: space-between; gap: var(--origami-e-s2); margin-bottom: var(--origami-e-s1); }
            .wbk-slider-label { flex: 1; margin-bottom: 0; }
            .wbk-slider-num {
                width: 48px; flex-shrink: 0; text-align: end; border: none; background: none;
                color: var(--primary-color); font-size: var(--origami-e-f-label); font-weight: 600;
                font-family: inherit; padding: 0; outline: none; -moz-appearance: textfield;
                &::-webkit-inner-spin-button, &::-webkit-outer-spin-button { -webkit-appearance: none; }}
            .wbk-slider-range {
                width: 100%; height: 4px; accent-color: var(--primary-color); cursor: pointer;
                appearance: none; -webkit-appearance: none; display: block;
                background: linear-gradient(calc(90deg * var(--scale-direction, 1)), var(--primary-color) 0%, var(--primary-color) var(--origami-slider-pct, 50%), rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.18) var(--origami-slider-pct, 50%));
                border-radius: 2px; border: none; outline: none;
                &::-webkit-slider-thumb { -webkit-appearance: none; width: 16px; height: 16px; border-radius: 50%; background: var(--primary-color); cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,0.25); }
                &::-moz-range-thumb { width: 16px; height: 16px; border-radius: 50%; background: var(--primary-color); cursor: pointer; border: none; box-shadow: 0 1px 4px rgba(0,0,0,0.25); }}
            .wbk-slider-helper { font-size: var(--origami-e-f-meta); color: var(--secondary-text-color); margin-top: var(--origami-e-s1); line-height: 1.4; }
            .wbk-slider-status { font-size: var(--origami-e-f-meta); color: var(--primary-color); margin-top: 2px; line-height: 1.4; font-weight: 500; }
            /* Free container positioning */
            .free-pos-layout { display: grid; grid-template-columns: auto 1fr; gap: var(--origami-e-s3); align-items: start; }
            .offset-fields { display: grid; grid-template-columns: 1fr 1fr; gap: var(--origami-e-s2); }
            .offset-field { display: flex; flex-direction: column; gap: var(--origami-e-s1); & .offset-field-label { margin-bottom: 0; } & input { width: 100%; box-sizing: border-box; height: 36px; padding: 0 10px; border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.18); background: var(--mdc-text-field-fill-color, rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06)); color: var(--primary-text-color); border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-body); font-family: inherit; &:focus { outline: none; border-color: var(--primary-color); } &::placeholder { color: var(--secondary-text-color); opacity: 0.7; } } }
            .anchor-grid { direction: ltr; display: grid; grid-template-columns: repeat(3, 30px); grid-template-rows: repeat(3, 30px); gap: 4px; }
            .anchor-cell { width: 30px; height: 30px; border: 1.5px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.15); border-radius: var(--origami-e-r-ctrl); background: transparent; cursor: pointer; transition: border-color var(--origami-e-t), background var(--origami-e-t); &:hover:not(.active) { border-color: var(--primary-color); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.07); } &.active { border-color: var(--primary-color); background: var(--primary-color); } }
            .clearable-field { position: relative; & ha-form { padding-inline-end: 0; } & .clear-btn { position: absolute; top: 8px; inset-inline-end: 4px; width: 24px; height: 24px; padding: 0; margin: 0; border: none; background: transparent; color: var(--secondary-text-color); cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 50%; opacity: 0.6; transition: opacity var(--origami-e-t), color var(--origami-e-t); z-index: 1; &:hover { opacity: 1; color: var(--error-color); } & ha-icon { --mdc-icon-size: 16px; } } }
            /* Ring threshold rows */
            .ring-threshold-row {
                display: flex; align-items: center; gap: var(--origami-e-s2); padding: var(--origami-e-s2) 0;
                & + .ring-threshold-row { border-top: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06); padding-top: var(--origami-e-s2); } }
            .ring-threshold-row .button-color-swatch { width: 28px; height: 22px; flex-shrink: 0; }
            .ring-threshold-row input[type="text"] {
                flex: 1; min-width: 0; height: 30px; padding: 0 8px; border: 1px solid transparent;
                background: rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.07); color: var(--primary-text-color);
                border-radius: var(--origami-e-r-ctrl); font-size: var(--origami-e-f-body); font-family: inherit;
                &:focus { outline: none; border-color: var(--primary-color); } }
            .ring-threshold-row .threshold-label { white-space: nowrap; margin-bottom: 0; padding-inline-start: 0; }
            .ring-threshold-del {
                width: 22px; height: 22px; border: 0; border-radius: 50%; padding: 0;
                background: transparent; color: var(--secondary-text-color); cursor: pointer;
                display: flex; align-items: center; justify-content: center; flex-shrink: 0;
                transition: background var(--origami-e-t), color var(--origami-e-t);
                &:hover { background: rgba(var(--rgb-error-color, 211, 47, 47), 0.12); color: var(--error-color); } }
            .ring-threshold-add {
                display: flex; align-items: center; justify-content: center; gap: var(--origami-e-s2);
                width: 100%; padding: var(--origami-e-s2); margin-top: var(--origami-e-s2); border: 1.5px solid rgba(var(--rgb-primary-color, 0, 120, 212), 0.4);
                border-radius: var(--origami-e-r-ctrl); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.06); color: var(--primary-color);
                font-size: var(--origami-e-f-label); font-weight: 500; cursor: pointer; transition: background var(--origami-e-t), border-color var(--origami-e-t);
                &:hover { background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.12); border-color: var(--primary-color); }
                & ha-icon { --mdc-icon-size: 16px; }}
            /* Visual Button Builder */
            .vcb { display: flex; flex-direction: column; gap: var(--origami-e-s2); }
            /* Layout picker: icon placement x text stacking, as pictures */
            .layout-picker { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--origami-e-s2); }
            .layout-card { border: 1.5px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.10); border-radius: var(--origami-e-r-box); padding: 9px 4px; cursor: pointer; background: transparent; transition: border-color 0.12s, background 0.12s; display: flex; align-items: center; justify-content: center; min-height: 42px; }
            .layout-card:hover { border-color: rgba(var(--rgb-primary-color, 0, 120, 212), 0.4); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.03); }
            .layout-card.active { border-color: var(--primary-color); background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.08); }
            .lp-fig { display: flex; align-items: center; gap: 4px; }
            .lp-fig.vertical { flex-direction: column; gap: 3px; }
            .lp-fig.split { flex-direction: row-reverse; }
            .lp-fig.split .lp-txt { flex-direction: column; align-items: flex-start; }
            .lp-sq { width: 10px; height: 10px; border-radius: 3px; background: var(--primary-color); opacity: 0.35; flex-shrink: 0; }
            .layout-card.active .lp-sq { opacity: 0.6; }
            .lp-txt { display: flex; gap: 3px; align-items: center; }
            .lp-bar { height: 3px; border-radius: 1.5px; background: var(--primary-text-color); }
            .lp-bar.lg { width: 14px; opacity: 0.4; }
            .lp-bar.sm { width: 9px; opacity: 0.25; }
            .layout-card.active .lp-bar.lg { opacity: 0.6; }
            .layout-card.active .lp-bar.sm { opacity: 0.4; }
            .vcb-grid { display: grid; grid-template-columns: 1fr 1fr; gap: var(--origami-e-s2); }
            .vcb-section { border-top: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06); }
            .vcb-section-head { display: flex; align-items: center; gap: var(--origami-e-s2); padding: 8px 0 2px; cursor: pointer; user-select: none; }
            .vcb-section-head ha-icon { --mdc-icon-size: 16px; color: var(--secondary-text-color); }
            .vcb-section-head ha-icon.chevron { transition: transform 0.12s; }
            .vcb-section-head.open ha-icon.chevron { transform: rotate(90deg); }
            .vcb-section-title { flex: 1; margin-bottom: 0; padding-inline-start: 0; }
            .vcb-section-body { padding: var(--origami-e-s2) 0 var(--origami-e-s3); }
            .vcb-section-body > * + * { margin-top: 6px; }
            .vcb-reorder { display: flex; gap: 2px; margin-inline-start: auto; }
            .vcb-reorder button { width: 22px; height: 20px; border: 1px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.10); border-radius: 4px; background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center; color: var(--secondary-text-color); padding: 0; transition: background 0.12s, color 0.12s; }
            .vcb-reorder button:hover { background: rgba(var(--rgb-primary-color, 0, 120, 212), 0.12); color: var(--primary-color); }
            .vcb-reorder button:disabled { opacity: 0.15; cursor: default; pointer-events: none; }
            .vcb-reorder button ha-icon { --mdc-icon-size: 13px; }
            .vcb-section.dimmed > .vcb-section-head { opacity: 0.45; }
            .vcb-section.dimmed > .vcb-section-head:hover { opacity: 0.7; }
            .vcb-nested-group { margin-inline-start: 12px; padding-inline-start: 10px; border-inline-start: 2px solid rgba(var(--rgb-primary-text-color, 0, 0, 0), 0.06); }
            .vcb-add-el { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--origami-e-s2); margin-top: var(--origami-e-s2); }
            .vcb-add-el .add-card-btn { margin-top: 0; }
            /* Right-to-left languages */
            .chevron { scale: var(--scale-direction, 1) 1; }
            input[type="text"], input[type="text"]::placeholder, .row-title-main, .row-title-meta { unicode-bidi: plaintext; }
        `;}
    setConfig(config) {
        const migrated = this.migrate ? this.migrate(config || {}) : (config || {}), c = { ...migrated };
        let autofilled = migrated !== config;
        if (!c.weather_entity && this.hass && this.hass.states) {
            const firstWeather = Object.keys(this.hass.states).find((id) => id.startsWith("weather."));
            if (firstWeather) { c.weather_entity = firstWeather; autofilled = true; }}
        if ("moon_phase_entity" in c) {
            delete c.moon_phase_entity;
            autofilled = true;}
        this._config = this._cleanConfig(c);
        if (autofilled) Promise.resolve().then(() => this._emit());}
    get _formData() {
        if (this._cachedFormData && this._cachedFormConfig === this._config) {
            return this._cachedFormData;}
        const c = { ...DISPLAY_DEFAULTS, ...(this._config || {}) };
        this._cachedFormData = c; this._cachedFormConfig = this._config;
        return c;}
    _setVisualMode(mode) {
        const clear = ["weather_image_path", "weather_image_path_dark", "weather_image_type", "weather_image_front"];
        const withColor = mode === "color" || mode === "images" ? clear : [...clear, "background_color", "background_color_dark", ...CARD_THRESHOLD_KEYS];
        if (mode === "card") {
            this._patch({ background_mode: mode, color_mode: "theme" }, { strip: withColor });
        } else if (mode === "none" || mode === "color") {
            this._patch({ background_mode: mode }, { strip: withColor });
        } else if (mode === "images") {
            this._patch({ background_mode: "images", weather_image_path: "/local/weather-images/light" }, { strip: withColor.filter(k => k !== "weather_image_path") });
        } else {
            this._patch({ background_mode: "default" }, { strip: withColor });
        }}
    _getContainers() {
        const areas = (this._config || {}).button_containers;
        return Array.isArray(areas) && areas.length > 0
            ? areas.map(a => (a && typeof a === "object") ? a : {})
            : [];
    }
    _getButtonsForContainer(containerIdx) {
        const container = this._getContainers()[containerIdx];
        const buttons = container && container.buttons;
        return Array.isArray(buttons) && buttons.length > 0
            ? buttons.map(s => (s && typeof s === "object") ? s : {})
            : [];
    }
    _commitContainers(list) {
        if (!Array.isArray(list) || list.length === 0) {
            this._patch({}, { strip: ["button_containers"] });
            return;
        }
        this._patch({ button_containers: list });
    }
    _updateContainerAt(idx, newContainer) {
        const list = this._getContainers().map((a, i) => i === idx ? newContainer : a);
        this._commitContainers(list);
    }
    _commitButtonsInContainer(containerIdx, buttons) {
        const areas = [...this._getContainers()];
        const container = { ...areas[containerIdx] };
        if (!buttons || buttons.length === 0) delete container.buttons;
        else container.buttons = buttons;
        areas[containerIdx] = container;
        this._commitContainers(areas);
    }
    _updateContainerField(containerIdx, key, value) {
        const container = { ...(this._getContainers()[containerIdx] || {}) };
        const isEmpty = value === null || value === undefined || value === "";
        if (isEmpty) delete container[key];
        else container[key] = value;
        this._updateContainerAt(containerIdx, container);
    }
    _containerTitle(container, idx) {
        const hasVis = Array.isArray(container.visibility) && container.visibility.length > 0;
        if (container.custom_cards) {
            const cards = Array.isArray(container.custom_cards) ? container.custom_cards : [];
            return `${this._t(cards.length !== 1 ? "{n} cards" : "{n} card", { n: cards.length })}${hasVis ? ` · ${this._t("conditional")}` : ""}`;
        }
        const count = Array.isArray(container.buttons) ? container.buttons.length : 0;
        return `${this._t(count !== 1 ? "{n} buttons" : "{n} button", { n: count })}${hasVis ? ` · ${this._t("conditional")}` : ""}`;
    }
    _computeLabel = (schema) => {
        if (!schema || !schema.name) return "";
        if (schema.name in LABELS) return this._t(LABELS[schema.name]);
        return schema.name;};
    _valueChanged(ev) {
        ev.stopPropagation(); if (!this._config) return;
        this._patch({ ...((ev.detail && ev.detail.value) || {}) }, { replace: true });}
    _patch(changes, opts) {
        const options = opts || {};
        const base = options.replace ? {} : { ...(this._config || {}) };
        const next = { ...base, ...changes };
        if (Array.isArray(options.strip)) {
            for (const k of options.strip) delete next[k];}
        this._config = this._cleanConfig(next);
        this._emit();}
    _cleanConfig(config) {
        const out = { ...config };
        for (const key of Object.keys(out)) {
            if (key === "button_containers") continue;
            const v = out[key];
            if (v === "" || v === null || v === undefined) {
                delete out[key];
                continue;}
            if (Array.isArray(v) && v.length === 0) {
                delete out[key];
                continue;}
            if (typeof v === "object" && !Array.isArray(v) && Object.keys(v).length === 0) delete out[key];}
        for (const [k, defVal] of Object.entries(DISPLAY_DEFAULTS)) {
            if (out[k] === defVal) delete out[k];}
        const ordered = {};
        for (const k of KEY_ORDER) {
            if (k === "button_containers") continue;
            if (k in out) ordered[k] = out[k];}
        for (const k of Object.keys(out)) {
            if (k === "button_containers") continue;
            if (!(k in ordered)) ordered[k] = out[k];}
        if ("button_containers" in out) ordered.button_containers = out.button_containers;
        if (Array.isArray(ordered.button_containers)) {
            const cleaned = ordered.button_containers.map(c => this._cleanContainer(c || {}));
            if (cleaned.length === 0) delete ordered.button_containers;
            else ordered.button_containers = cleaned;
        }
        return ordered;}
    _emit() {
        this.dispatchEvent(new CustomEvent("config-changed", {
            detail: { config: { ...(this._config || {}) } }, bubbles: true, composed: true}));}
    _renderForm(schema) {
        if (!schema || schema.length === 0) return "";
        return html`<ha-form
                .hass=${this.hass}
                .data=${this._formData}
                .schema=${schema}
                .computeLabel=${this._computeLabel}
                @value-changed=${this._valueChanged}
            ></ha-form>`;}
    _renderEntityField(name, opts) {
        const o = opts || {};
        const value = (this._formData || {})[name] || "";
        const selector = { entity: o.domain ? { domain: o.domain } : {} };
        return html`<ha-selector
                .hass=${this.hass}
                .selector=${selector}
                .value=${value}
                .label=${this._t(o.label != null ? o.label : (LABELS[name] || ""))}
                @value-changed=${(e) => { e.stopPropagation(); this._updateField(name, (e.detail && e.detail.value) || ""); }}
            ></ha-selector>`;}
    _renderClearableText(name) {
        const val = (this._formData || {})[name];
        return html`<div class="clearable-field">
            ${this._renderForm([{ name, selector: { text: {} } }])}
            ${val ? html`<button type="button" class="clear-btn" title=${this._t("Clear")} @click=${() => this._updateField(name, "")}><ha-icon icon="mdi:close"></ha-icon></button>` : ""}
        </div>`;}
    _renderDisclosure(label, content) {
        const isAdvanced = label === "Advanced options";
        return html`<details class="disclosure" @toggle=${this._onDisclosureToggle}>
                <summary>
                    <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
                    ${isAdvanced ? html`<ha-icon icon="mdi:cog-outline"></ha-icon>` : ""}
                    <span>${this._t(label)}</span></summary>
                <div class="disclosure-body">${content}</div></details>`;}
    _renderSubDisclosure(label, content) {
        return html`<details class="sub-disclosure" @toggle=${this._onSubDisclosureToggle}>
                <summary>
                    <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
                    <span>${this._t(label)}</span></summary>
                <div class="disclosure-body">${content}</div></details>`;}
    _onSubDisclosureToggle(e) {
        const el = e.currentTarget; if (!el.open) return; const parent = el.parentElement;
        if (!parent) return;
        parent.querySelectorAll(":scope > details.sub-disclosure[open]").forEach((d) => {
            if (d !== el) d.open = false;});}
    _onDisclosureToggle(e) {
        const el = e.currentTarget; if (!el.open) return; const parent = el.parentElement;
        if (!parent) return;
        parent.querySelectorAll(":scope > details.disclosure[open]").forEach((d) => {
            if (d !== el) d.open = false;});}
    _updateField(field, value) {
        const isEmpty = value === null || value === undefined || value === "";
        if (isEmpty) { this._patch({}, { strip: [field] }); return; }
        this._patch({ [field]: value });}
    _onPanelToggle(id, expanded) {
        if (expanded) this._openPanel = id;
        else if (this._openPanel === id) this._openPanel = null;}
    _applyPreset(preset) {
        const current = this._config || {};
        const entity = current.weather_entity || "";
        const next = instantiatePreset(preset, entity, this.hass);
        if (entity) next.weather_entity = entity;
        for (const key of ["type", "name", "sun_entity", "icon_path"]) {
            if (current[key] != null && current[key] !== "") next[key] = current[key];
        }
        this._patch(next, { replace: true });
        this._expandedContainer = null;
        this._expandedButton = null;
        this._expandedCard = null;}
    _imagesHint(c) {
        const path = `${c.weather_image_path || ""} ${c.weather_image_path_dark || ""}`;
        const text = /hazymorning\/origami@/.test(path) ? this._t("These pictures are loaded from the internet. Picking the Diorama layout switches to the copies that come with the card.")
            : /(^|\s)diorama\//.test(path) ? this._t("These pictures come with the card and work without internet.")
            : localizeTemplate(this.hass, "Put the pictures in a folder in {folder} and enter it here as {path}. {more}", {
                folder: html`<code dir="ltr">/config/www</code>`, path: html`<code dir="ltr">/local/…/</code>`,
                more: html`<a href="https://github.com/hazymorning/origami_weather#pictures" target="_blank" rel="noreferrer">${this._t("More")}</a>` });
        return html`<div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${text}</span></div>`;
    }
    _renderLayoutsPanel() {
        return html`<div class="settings-group">
            <div class="button-nudge info"><ha-icon icon="mdi:alert-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${localizeTemplate(this.hass, "{careful} Picking a layout replaces all current settings.", { careful: html`<b>${this._t("Careful:")}</b>` })}</span></div>
            <div class="preset-grid">
                ${LAYOUT_PRESETS.map((preset) => html`
                    <button type="button" class="preset-card" @click=${() => this._applyPreset(preset)}>
                        <span class="preset-icon"><ha-icon icon=${preset.icon}></ha-icon></span>
                        <span class="preset-text"><span class="preset-name">${this._t(preset.name)}</span><span class="preset-desc">${this._t(preset.description)}</span></span>
                    </button>`)}
            </div>
            <div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${localizeTemplate(this.hass, "{tip} All layouts use the same containers, buttons and elements, so parts can be copied from one layout to another in the code editor. Containers and buttons can also show up only when needed, with visibility conditions or with a {link} that a tap turns on, like the next days in Sky.", {
                tip: html`<b>${this._t("Tip:")}</b>`,
                link: html`<a href="https://github.com/hazymorning/origami_weather/blob/main/REFERENCE.md#buttons" target="_blank" rel="noreferrer">${this._t("card switch")}</a>` })}</span></div></div>`;}
    _renderSwitchTap(action, set) {
        const name = action && action.action === "toggle" && String(action.entity || "").startsWith("origami.") ? action.entity.slice(8) : "", value = name && action.state ? String(action.state) : "";
        const toggle = (n, v) => ({ action: "toggle", entity: `origami.${n}`, ...(v ? { state: v } : {}) });
        return html`<div class="compact-fields"><div class="compact-field"><span class="compact-field-label">${this._t("Switch")}</span>
                <input type="text" placeholder=${this._t("none")} .value=${name}
                    @change=${(e) => { const v = e.target.value.trim(); if (v || name) set(v ? toggle(v, value) : null); }}></div>
            ${name ? html`<div class="compact-field"><span class="compact-field-label">${this._t("Value")}</span>
                <input type="text" placeholder="on" .value=${value}
                    @change=${(e) => set(toggle(name, e.target.value.trim()))}></div>` : ""}</div>
            ${name ? html`<div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${!value ? this._t("A tap turns this switch on or off.") : value === "off" ? this._t("A tap turns this switch off.") : this._t("A tap sets this switch to {value}, or to off when it is already {value}.", { value })} ${this._t("Containers and buttons with a Switch condition for {name} show or hide with it.", { name })}</span></div>` : ""}`;}
    _renderSunMoonPanel() {
        const c = this._formData || {};
        const sunEnabled = c.sun_enabled !== false, moonEnabled = c.moon_enabled !== false;
        const xDynamic = c.sun_moon_x === "dynamic", xCss = !xDynamic && c.sun_moon_x != null && c.sun_moon_x !== "" && isNaN(c.sun_moon_x);
        const yRaw = c.sun_moon_y;
        const yFixed = yRaw != null && yRaw !== "", yCss = yFixed && isNaN(yRaw), yPath = yCss && /^\S+\s+\S+$/.test(String(yRaw).trim());
        return html`<div class="settings-group">
            <div class="toggle-group"><label class="toggle-row"><span>${this._t("Show Sun")}</span>
                <ha-switch .checked=${sunEnabled}
                    @change=${(e) => this._updateField("sun_enabled", e.target.checked ? "" : false)}></ha-switch></label>
                <label class="toggle-row"><span>${this._t("Show Moon")}</span>
                <ha-switch .checked=${moonEnabled}
                    @change=${(e) => this._updateField("moon_enabled", e.target.checked ? "" : false)}></ha-switch></label></div>
            ${sunEnabled || moonEnabled ? html`
                ${this._renderEntityField("sun_entity", { domain: "sun" })}
                ${sunEnabled ? this._renderSlider("sun_size", LABELS.sun_size, 20, 200, 2) : ""}
                ${moonEnabled ? this._renderSlider("moon_size", LABELS.moon_size, 20, 200, 2) : ""}
                <div class="compact-field">
                    <span class="compact-field-label">${this._t(LABELS.sun_moon_x)}</span>
                    <div class="segmented segmented-compact">
                        <button type="button" class=${xDynamic ? "active" : ""} @click=${() => this._updateField("sun_moon_x", "dynamic")}>${this._t("Dynamic")}</button>
                        <button type="button" class=${!xDynamic ? "active" : ""} @click=${() => this._updateField("sun_moon_x", 50)}>${this._t("Fixed")}</button>
                    </div></div>
                ${xDynamic ? "" : xCss ? html`<div class="compact-field"><input type="text" .value=${String(c.sun_moon_x)}
                    @change=${(e) => this._updateField("sun_moon_x", e.target.value.trim() || 50)}></div>` : this._renderSlider("sun_moon_x", "", 0, 100, 1)}
                <div class="compact-field">
                    <span class="compact-field-label">${this._t(LABELS.sun_moon_y)}</span>
                    <div class="segmented segmented-compact">
                        <button type="button" class=${!yFixed || yPath ? "active" : ""} @click=${() => this._updateField("sun_moon_y", "")}>${this._t("Dynamic")}</button>
                        <button type="button" class=${yFixed && !yPath ? "active" : ""} @click=${() => this._updateField("sun_moon_y", 50)}>${this._t("Fixed")}</button>
                    </div></div>
                ${!yFixed ? "" : yCss ? html`<div class="compact-field"><input type="text" .value=${String(yRaw)}
                    @change=${(e) => this._updateField("sun_moon_y", e.target.value.trim() || 50)}></div>` : this._renderSlider("sun_moon_y", "", 0, 100, 1)}` : ""}</div>`;}
    _renderCardStyleSegmented() {
        return html`<div class="compact-fields">
                    ${this._renderCardHeightControl()}
                    ${this._renderCompactField("card_padding", "e.g. 16px")}</div>`;}
    _renderCardHeightControl() {
        const raw = this._formData.card_height;
        const rawStr = String(raw == null ? "" : raw).toLowerCase().trim();
        const mode = ["content", "auto", "square"].includes(rawStr) ? rawStr : "fixed";
        const fixedVal = mode === "fixed" ? String(raw == null ? "" : raw) : "";
        const setMode = (m) => this._updateField("card_height", m === "fixed" ? fixedVal || "220" : m);
        const modes = [{ v: "content", l: "Content|height" }, { v: "auto", l: "Fill" }, { v: "fixed", l: "Fixed" }, { v: "square", l: "Square" }];
        return html`<div class="compact-field">
                <span class="compact-field-label">${this._t(LABELS.card_height)}</span>
                <div class="segmented segmented-compact">
                    ${modes.map(o => html`<button type="button" class=${mode === o.v ? "active" : ""}
                        @click=${() => setMode(o.v)}>${this._t(o.l)}</button>`)}</div>
                ${mode === "fixed" ? html`<input class="card-height-value" type="text" placeholder=${this._t("e.g. 220")}
                        .value=${fixedVal}
                        @change=${(e) => this._updateField("card_height", e.target.value || "220")}
                    >` : ""}</div>`;}
    _parseOffset(raw) {
        if (!raw || typeof raw !== "string") return [0, 0, 0, 0];
        const parts = raw.trim().split(/\s+/).map((p) => parseInt(p, 10) || 0);
        switch (parts.length) {
            case 0:  return [0, 0, 0, 0]; case 1:  return [parts[0], parts[0], parts[0], parts[0]]; case 2:  return [parts[0], parts[1], parts[0], parts[1]];
            case 3:  return [parts[0], parts[1], parts[2], parts[1]];
            default: return [parts[0], parts[1], parts[2], parts[3]];}}
    _serializeOffset(arr) {
        if (arr.every((v) => v === 0)) return "";
        return arr.map((v) => `${v}px`).join(" ");}
    _setOffsetPart(index, rawValue) {
        const parts = this._parseOffset(this._formData.card_offset); parts[index] = parseInt(rawValue, 10) || 0;
        this._updateField("card_offset", this._serializeOffset(parts));}
    _renderOffsetPicker() {
        const parts = this._parseOffset(this._formData.card_offset), edges = ["Top", "Right", "Bottom", "Left"];
        return html`<div class="settings-group-label">${this._t(LABELS.card_offset)}</div>
                <div class="composite-grid-4">
                    ${edges.map( (label, i) => html`<label> <span>${this._t(label)}</span> <input
                                    type="number"
                                    step="1"
                                    .value=${String(parts[i])}
                                    @change=${(e) =>
                                        this._setOffsetPart(i, e.target.value)}
                                ></label>`)}</div>`;}
    _renderContainerCustomCardsEditor(containerIdx) {
        const container = this._getContainers()[containerIdx] || {};
        const cards = Array.isArray(container.custom_cards) ? container.custom_cards : [];
        return html`${cards.map((card, idx) => this._renderContainerCardRow(card, idx, cards.length, containerIdx))}
            <button type="button" class="add-card-btn" @click=${() => this._addContainerCard(containerIdx)}>
                <ha-icon icon="mdi:plus"></ha-icon>
                <span>${this._t("Add card")}</span></button>`;}
    _renderListRow({ idx, total, expanded, title, badge, onToggle, onMoveUp, onMoveDown, onRemove, onDuplicate, body }) {
        return html`<div class="card-row ${expanded ? "expanded" : ""}">
                <div class="card-row-head" @click=${onToggle}>
                    <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
                    ${badge ? badge : ""}
                    <span class="card-row-title">${title}</span>
                    <div class="card-row-actions" @click=${(e) => e.stopPropagation()}>
                        <button type="button" title=${this._t("Move up")} ?disabled=${idx === 0} @click=${onMoveUp}><ha-icon icon="mdi:arrow-up"></ha-icon></button>
                        <button type="button" title=${this._t("Move down")} ?disabled=${idx === total - 1} @click=${onMoveDown}><ha-icon icon="mdi:arrow-down"></ha-icon></button>
                        ${onDuplicate ? html`<button type="button" title=${this._t("Duplicate")} @click=${onDuplicate}><ha-icon icon="mdi:content-copy"></ha-icon></button>` : ""}
                        <button type="button" title=${this._t("Delete")} @click=${onRemove}><ha-icon icon="mdi:delete-outline"></ha-icon></button></div></div>
                ${expanded ? html`<div class="card-row-body">${body}</div>` : ""}</div>`;}
    _renderContainerCardRow(card, idx, total, containerIdx) {
        const expanded = this._expandedCard === idx;
        const title = html`<span class="row-title-main">${(card && card.type) ? String(card.type).replace(/^custom:/, "") : this._t("card")}</span>`;
        const body = html`<div class="card-size-row">
                <div class="offset-field">
                    <span class="offset-field-label">${this._t("Custom width")}</span>
                    <input type="text"
                        placeholder=${this._t("e.g. 140px or 60%")}
                        .value=${card.custom_width || ""}
                        @change=${(e)=>{const v=e.target.value.trim(); const nc={...card}; if(v) nc.custom_width=v; else delete nc.custom_width; this._updateContainerCardAt(containerIdx,idx,nc);}}
                    ></div>
                <div class="offset-field">
                    <span class="offset-field-label">${this._t("Custom height")}</span>
                    <input type="text"
                        placeholder=${this._t("e.g. 110px")}
                        .value=${card.custom_height || ""}
                        @change=${(e)=>{const v=e.target.value.trim(); const nc={...card}; if(v) nc.custom_height=v; else delete nc.custom_height; this._updateContainerCardAt(containerIdx,idx,nc);}}
                    ></div></div>
            <ha-form
                .hass=${this.hass}
                .data=${{ _card: card }}
                .schema=${[{ name: "_card", selector: { object: {} } }]}
                .computeLabel=${() => ""}
                @value-changed=${(e) => {
                    e.stopPropagation();
                    this._updateContainerCardAt(containerIdx, idx, (e.detail && e.detail.value && e.detail.value._card) || {});}}
            ></ha-form>`;
        return this._renderListRow({
            idx, total, expanded, title, body, onToggle: () => this._toggleCardExpanded(idx),
            onMoveUp: () => this._moveContainerCard(containerIdx, idx, -1), onMoveDown: () => this._moveContainerCard(containerIdx, idx, 1), onRemove: () => this._removeContainerCard(containerIdx, idx),});}
    _toggleCardExpanded(idx) {
        this._expandedCard = this._expandedCard === idx ? null : idx;}
    _moveContainerCard(containerIdx, idx, delta) {
        const container = { ...(this._getContainers()[containerIdx] || {}) };
        const cards = [...(container.custom_cards || [])];
        const target = idx + delta; if (target < 0 || target >= cards.length) return;
        [cards[idx], cards[target]] = [cards[target], cards[idx]];
        if (this._expandedCard === idx) this._expandedCard = target;
        else if (this._expandedCard === target) this._expandedCard = idx;
        container.custom_cards = cards; this._updateContainerAt(containerIdx, container);}
    _removeContainerCard(containerIdx, idx) {
        const container = { ...(this._getContainers()[containerIdx] || {}) };
        const cards = [...(container.custom_cards || [])];
        cards.splice(idx, 1);
        if (this._expandedCard === idx) this._expandedCard = null;
        else if (typeof this._expandedCard === "number" && this._expandedCard > idx) this._expandedCard--;
        if (cards.length) container.custom_cards = cards; else delete container.custom_cards;
        this._updateContainerAt(containerIdx, container);}
    _updateContainerCardAt(containerIdx, idx, newCard) {
        const container = { ...(this._getContainers()[containerIdx] || {}) };
        const cards = [...(container.custom_cards || [])];
        cards[idx] = newCard;
        container.custom_cards = cards; this._updateContainerAt(containerIdx, container);}
    _addContainerCard(containerIdx) {
        const container = { ...(this._getContainers()[containerIdx] || {}) };
        const cards = [...(container.custom_cards || []), { type: "entity", entity: "", custom_width: "100%" }];
        this._expandedCard = cards.length - 1;
        container.custom_cards = cards; this._updateContainerAt(containerIdx, container);}
    _buttonTitle(button) {
        const els = button && Array.isArray(button.elements) ? button.elements : [];
        const firstStatic = els.find(e => e && e.type === "text" && typeof e.text === "string" && e.text.trim());
        const name = (firstStatic ? firstStatic.text : "").toString().trim(), entity = (button && button.entity || "").toString().trim();
        const attribute = (button && button.attribute || "").toString().trim();
        const own = (button && typeof button.name === "string" ? button.name : "").trim();
        const two = (main, meta) => own
            ? html`<span class="row-title-main">${own}</span><span class="row-title-meta">${[main, meta].filter(Boolean).join(" · ")}</span>`
            : html`<span class="row-title-main">${main}</span>${meta ? html`<span class="row-title-meta">${meta}</span>` : ""}`;
        if (!entity) return two(name || this._t("Choose an entity"), name ? this._t("no entity") : "");
        const st = this.hass && this.hass.states && this.hass.states[entity], friendly = st && st.attributes && st.attributes.friendly_name;
        const label = friendly || entity;
        if (button.forecast) {
            const type = this._t(button.forecast === "hourly" ? "Hourly" : "Daily"), offset = parseInt(button.forecast_offset, 10) || 0;
            const offsetLabel = button.forecast === "hourly"
                ? this._t(offset === 0 ? "next hour" : "+{n}h", { n: offset + 1 })
                : this._t(offset === 0 ? "today" : offset === 1 ? "tomorrow" : "+{n}d", { n: offset });
            const firstFcAttr = (els.find(e => e && e.type === "text" && !e.entity && e.attribute) || {}).attribute;
            return two(name || label, `${type} · ${offsetLabel} · ${this._attrName(entity, firstFcAttr || "condition", true)}`);}
        const attrName = attribute && this._attrName(entity, attribute);
        return two(name || label, name ? (attrName ? `${label} · ${attrName}` : label) : attrName);}
    _textTitle(button, txt) {
        const t = txt && typeof txt === "object" ? txt : {};
        if (t.entity) {
            const st = this.hass && this.hass.states && this.hass.states[t.entity];
            const label = (st && st.attributes && st.attributes.friendly_name) || t.entity;
            return t.attribute ? `${label} [${this._attrName(t.entity, t.attribute)}]` : label;}
        if (typeof t.text === "string" && t.text.trim()) return `“${t.text.trim()}”`;
        if (t.attribute) return button.forecast && t.attribute === "datetime" ? this._t("Time label") : `[${this._attrName(button.entity, t.attribute, button.forecast)}]`;
        if (button.forecast) return this._t("Forecast [condition]");
        return button.attribute ? `[${this._attrName(button.entity, button.attribute)}]` : this._t("Entity value");}
    _cleanButton(button) {
        const out = { ...button };
        if (!out.entity) { delete out.attribute; delete out.forecast; delete out.forecast_offset; }
        if (!out.forecast) delete out.forecast_offset;
        else delete out.attribute;
        if (out.forecast_offset === 0) delete out.forecast_offset;
        if (Array.isArray(out.elements)) {
            const elements = out.elements
                .map(e => this._cleanElement(e || {}))
                .filter(e => e && (e.type === "text" || e.type === "icon" || e.type === "bar"));
            if (elements.length === 1 && elements[0].type === "text" && Object.keys(elements[0]).length === 1) delete out.elements;
            else out.elements = elements;
        }
        if (out.type === 'ring') {
            if (!out.ring_values && (out.gauge_entity || out.gauge_attribute)) out.ring_values = [{ entity: out.gauge_entity, attribute: out.gauge_attribute }];
            delete out.gauge_entity; delete out.gauge_attribute; this._cleanGauge(out, "ring_");
        } else for (const k of Object.keys(out)) if (/^(ring|gauge)_/.test(k)) delete out[k];
        if (!Array.isArray(out.color_thresholds) || out.color_thresholds.length === 0) { delete out.color_thresholds; delete out.color_threshold_entity; delete out.color_threshold_attribute; }
        for (const k of Object.keys(out)) {
            const v = out[k];
            if (v === "" || v === null || v === undefined || (v === false && !['background', 'icon_background', 'shadow', 'ring_fill'].includes(k))) delete out[k];}
        return nameFirst(out);}
    _cleanElement(el) {
        const out = { ...(el || {}) };
        const type = out.type === "icon" || out.type === "bar" ? out.type : "text";
        out.type = type;
        if (out.source === "entity" && out.entity) delete out.source;
        if (type === "bar") this._cleanGauge(out, "bar_");
        else delete out.bar_values;
        for (const k of Object.keys(out)) {
            if (k === "type") continue;
            const v = out[k];
            if (type === "text" && k === 'precision') { if (v === '' || v === null || v === undefined) delete out[k]; continue; }
            if (v === "" || v === null || v === undefined || (v === false && k !== 'icon_background' && k !== 'bar_fill' && !(k === 'bar_marker' && out.bar_shape))) delete out[k];
        }
        return out;}
    _cleanGauge(out, p) {
        const values = (Array.isArray(out[p + "values"]) ? out[p + "values"] : [])
            .filter(v => v && typeof v === "object")
            .map(v => { const o = { ...v }; for (const k of Object.keys(o)) { const val = o[k]; if (val === "" || val === null || val === undefined || val === false) delete o[k]; } return o; });
        if (values.length > 1 || Object.keys(values[0] || {}).length) out[p + "values"] = values; else delete out[p + "values"];
        const shaped = p === "bar_" && (out.bar_shape === "curve" || out.bar_shape === "sun");
        if (shaped ? out.bar_marker === true : values.length > 1 || out[p + "fill"] === false || out[p + "needle"] === true) delete out[p + "marker"];
        else if (!shaped && out[p + "marker"] !== true) { delete out[p + "marker_size"]; delete out[p + "marker_icon_size"]; }
        if (![out[p + "range_from"], out[p + "range_to"]].some(v => v !== undefined && v !== null && String(v) !== "")) delete out[p + "range_color"];}
    _cleanContainer(container) {
        const out = { ...(container || {}) };
        const layout = (out.layout || "wrap").toString().toLowerCase();
        if (layout !== "grid") delete out.columns;
        if (layout !== "horizontal-scroll" && layout !== "vertical-scroll") { delete out.scroll_count; delete out.scroll_fade; delete out.scroll_fade_size; delete out.row_height; }
        if (out.scroll_fade === true) delete out.button_blurred_background;
        else delete out.scroll_fade_size;
        if (layout === "wrap") delete out.layout;
        if (Array.isArray(out.buttons)) {
            const buttons = out.buttons.map(b => this._cleanButton(b || {}));
            if (buttons.length === 0) delete out.buttons;
            else out.buttons = buttons;
        }
        for (const k of Object.keys(out)) {
            const v = out[k];
            if ((k === "shadow" || k === "button_shadow" || k === "button_icon_background") && v === false) continue;
            if (Array.isArray(v)) { if (v.length === 0) delete out[k]; continue; }
            if (v === "" || v === null || v === undefined || v === false) delete out[k];
        }
        return nameFirst(out);}
    _updateButtonAt(containerIdx, idx, newButton) {
        const list = this._getButtonsForContainer(containerIdx).map((c, i) => i === idx ? this._cleanButton(newButton) : c);
        this._commitButtonsInContainer(containerIdx, list);}
    _addButton = (containerIdx) => {
        const list = this._getButtonsForContainer(containerIdx);
        const weatherEntity = (this._config && this._config.weather_entity) || "";
        const newButton = weatherEntity ? { entity: weatherEntity } : {};
        const next = [...list, newButton];
        this._expandedButton = next.length - 1;
        this._commitButtonsInContainer(containerIdx, next);};
    _moveButton(containerIdx, idx, delta) {
        const list = [...this._getButtonsForContainer(containerIdx)], target = idx + delta;
        if (target < 0 || target >= list.length) return; [list[idx], list[target]] = [list[target], list[idx]];
        if (this._expandedButton === idx) this._expandedButton = target;
        else if (this._expandedButton === target) this._expandedButton = idx;
        this._commitButtonsInContainer(containerIdx, list);}
    _removeButton(containerIdx, idx) {
        const list = [...this._getButtonsForContainer(containerIdx)]; list.splice(idx, 1);
        this._shiftAccordionOnRemove(containerIdx, idx);
        if (this._expandedButton === idx) this._expandedButton = null;
        else if (typeof this._expandedButton === "number" && this._expandedButton > idx) {
            this._expandedButton = this._expandedButton - 1;}
        this._commitButtonsInContainer(containerIdx, list);}
    _duplicateButton(containerIdx, idx) {
        const list = [...this._getButtonsForContainer(containerIdx)];
        list.splice(idx + 1, 0, { ...list[idx] });
        this._expandedButton = idx + 1;
        this._commitButtonsInContainer(containerIdx, list);}
    _toggleButtonExpanded(idx) {
        this._expandedButton = this._expandedButton === idx ? null : idx; this.requestUpdate();}
    _buttonLabel = (schema) => {
        if (!schema || !schema.name) return "";
        if (schema.name in BUTTON_LABELS) return this._t(BUTTON_LABELS[schema.name]);
        return schema.name;};
    _cssTextField(opts) {
        const { value, onCommit } = opts, label = this._t(opts.label), placeholder = this._t(opts.placeholder || "");
        const trim = opts.trim !== false;
        const has = value !== undefined && value !== null && String(value) !== "";
        const inherited = opts.inherit !== undefined && opts.inherit !== null && String(opts.inherit) !== ""
            ? String(opts.inherit) : "";
        const ph = inherited || placeholder;
        return html`<div class="css-field ${has && inherited ? "overridden" : ""}">
                <span class="css-field-label">${label}${has && inherited ? html`<button type="button" class="revert-dot"
                    title=${this._t("Back to {value}", { value: inherited })} @click=${() => onCommit("")}></button>` : ""}</span>
                <input type="text" placeholder=${ph}
                    .value=${has ? String(value) : ""}
                    @change=${(e) => onCommit(trim ? e.target.value.trim() : e.target.value)}></div>`;}
    _accKey(containerIdx, idx) { return `${containerIdx}:${idx}`; }
    _getSecOpen(containerIdx, idx) { return (this._secOpen && this._secOpen.get(this._accKey(containerIdx, idx))) || null; }
    _setSecOpen(containerIdx, idx, val) {
        if (!this._secOpen) this._secOpen = new Map();
        if (val) this._secOpen.set(this._accKey(containerIdx, idx), val);
        else this._secOpen.delete(this._accKey(containerIdx, idx));
    }
    _getNestedOpen(containerIdx, idx) { return (this._nestedOpen && this._nestedOpen.get(this._accKey(containerIdx, idx))) || null; }
    _setNestedOpen(containerIdx, idx, val) {
        if (!this._nestedOpen) this._nestedOpen = new Map();
        if (val) this._nestedOpen.set(this._accKey(containerIdx, idx), val);
        else this._nestedOpen.delete(this._accKey(containerIdx, idx));
    }
    _shiftAccordionOnRemove(containerIdx, removedIdx) {
        for (const map of [this._secOpen, this._nestedOpen]) {
            if (!map) continue;
            const next = new Map();
            for (const [k, v] of map) {
                const [c, i] = k.split(":");
                if (Number(c) !== containerIdx) { next.set(k, v); continue; }
                const bi = Number(i);
                if (bi === removedIdx) continue;
                if (bi > removedIdx) next.set(`${c}:${bi - 1}`, v);
                else next.set(k, v);
            }
            map.clear();
            for (const [k, v] of next) map.set(k, v);
        }
    }
    _renderThresholdList(opts) {
        const { list, swatchDefault, addLabel, addColor } = opts;
        const commit = opts.commit;
        const setAt = (ti, patch) => { const arr = [...list]; arr[ti] = { ...arr[ti], ...patch }; commit(arr); };
        const removeAt = (ti) => { const arr = [...list]; arr.splice(ti, 1); commit(arr.length ? arr : undefined); };
        const add = () => commit([...list, { value: "", color: addColor }]);
        const swatch = (t, ti, key) => html`<input type="color" class="button-color-swatch" title=${key === "color" ? "" : this._t("Dark mode")} .value=${t[key] || t.color || swatchDefault}
                    @mousedown=${(e) => this._nudgeColorInput(e)}
                    @input=${(e) => setAt(ti, { [key]: e.target.value })}
                    @change=${(e) => setAt(ti, { [key]: e.target.value })}>`;
        return html`
            ${list.map((t, ti) => html`<div class="ring-threshold-row"><span class="threshold-label">≥</span>
                <input type="text" placeholder=${this._t("value")} .value=${String(t.value != null ? t.value : "")}
                    @change=${(e) => setAt(ti, { value: e.target.value.trim() })}>
                ${swatch(t, ti, "color")}${opts.dark ? swatch(t, ti, "color_dark") : ""}
                <button type="button" class="ring-threshold-del" title=${this._t("Remove")} @click=${() => removeAt(ti)}><ha-icon icon="mdi:close" style="--mdc-icon-size:14px"></ha-icon></button></div>`)}
            <button type="button" class="ring-threshold-add" @click=${add}><ha-icon icon="mdi:plus" style="--mdc-icon-size:14px"></ha-icon> ${this._t(addLabel)}</button>`;
    }
    _renderButtonRow(button, idx, total, containerIdx) {
        const expanded = this._expandedButton === idx;
        const isFc = !!button.forecast;
        const buttonType = button.type || "";
        if (!expanded) {
            return this._renderListRow({
                idx, total, expanded, body: "", title: this._buttonTitle(button),
                onToggle: () => this._toggleButtonExpanded(idx), onMoveUp: () => this._moveButton(containerIdx, idx, -1),
                onMoveDown: () => this._moveButton(containerIdx, idx, 1), onDuplicate: () => this._duplicateButton(containerIdx, idx), onRemove: () => this._removeButton(containerIdx, idx)});}
        const entityId = (button.entity || "").toString().trim();
        const hasEntity = !!entityId;
        const fcEntityMissing = isFc && entityId && !entityId.startsWith("weather.");
        const cardWeatherEntity = (this._config && this._config.weather_entity) || "";
        const update = (next) => this._updateButtonAt(containerIdx, idx, next);
        const buttonForm = (schema) => html`<ha-form .hass=${this.hass} .data=${button}
                .schema=${schema} .computeLabel=${this._buttonLabel}
                @value-changed=${(e) => { e.stopPropagation(); const n = { ...((e.detail && e.detail.value) || {}) };
                    const st = !n.forecast && String(n.entity).split(".")[0] !== String(button.entity).split(".")[0] && this.hass.states[n.entity], gone = (a) => st && a && !(a in st.attributes);
                    if (gone(n.attribute)) delete n.attribute;
                    if (Array.isArray(n.elements)) n.elements = n.elements.map(el => el && !el.entity && gone(el.attribute) ? { ...el, attribute: undefined } : el);
                    update(n); }}></ha-form>`;
        const container = this._getContainers()[containerIdx] || {};
        const containerScrollable = ["horizontal-scroll", "vertical-scroll"].includes((container.layout || "").toString().toLowerCase());
        const BTN_INHERIT = { text_size: "button_text_size", padding: "button_padding", inner_gap: "button_gap" };
        const cssField = (key, label, placeholder) => this._cssTextField({
            value: button[key], label, placeholder, trim: true,
            inherit: BTN_INHERIT[key] ? container[BTN_INHERIT[key]] : undefined,
            onCommit: (v) => { const next = { ...button }; if (v) next[key] = v; else delete next[key]; update(next); },
        });
        const _r = (buttonKey, containerKey) => button[buttonKey] !== undefined ? button[buttonKey] : (container[containerKey] !== undefined ? container[containerKey] : undefined);
        const fmt = buttonStyle(_r("style", "button_style"));
        const fcOff = parseInt(button.forecast_offset, 10) || 0;
        const st = this.hass && this.hass.states && this.hass.states[entityId];
        const stAttr = st && st.attributes;
        const elements = Array.isArray(button.elements)
            ? button.elements.map(e => (e && typeof e === "object") ? e : {})
            : [{ type: "text" }];
        const commitElements = (arr) => {
            const n = { ...button };
            if (!arr.length) delete n.elements;
            else n.elements = arr;
            update(n);
        };
        const updateEl = (ei, nextEl) => commitElements(elements.map((e, i) => i === ei ? nextEl : e));
        const containerFmtNow = buttonStyle(container.button_style);
        const formatPicker = this._renderLayoutPicker(fmt, (f) => {
            const n = { ...button };
            if (f === containerFmtNow) delete n.style; else n.style = f;
            update(n);
        });
        const nestedOpen = this._getNestedOpen(containerIdx, idx);
        const setNested = (v) => { this._setNestedOpen(containerIdx, idx, v); this.requestUpdate(); };
        const moveEl = (ei, dir) => {
            const arr = [...elements]; const ni = ei + dir;
            if (ni < 0 || ni >= arr.length) return;
            [arr[ei], arr[ni]] = [arr[ni], arr[ei]];
            if (nestedOpen === `el-${ei}`) setNested(`el-${ni}`); else if (nestedOpen === `el-${ni}`) setNested(`el-${ei}`);
            commitElements(arr);
        };
        const removeEl = (ei) => {
            const arr = [...elements]; arr.splice(ei, 1);
            if (nestedOpen === `el-${ei}`) setNested(null);
            commitElements(arr);
        };
        const addEl = (type) => {
            const seed = type === "bar" ? { type: "bar" } : type === "icon" ? { type: "icon" } : { type: "text" };
            setNested(`el-${elements.length}`);
            commitElements([...elements, seed]);
        };
        const elReorder = (ei) => html`<span class="vcb-reorder" @click=${(e) => e.stopPropagation()}>
            <button type="button" ?disabled=${ei === 0} @click=${() => moveEl(ei, -1)} title=${this._t("Move up")}><ha-icon icon="mdi:chevron-up"></ha-icon></button>
            <button type="button" ?disabled=${ei === elements.length - 1} @click=${() => moveEl(ei, 1)} title=${this._t("Move down")}><ha-icon icon="mdi:chevron-down"></ha-icon></button>
            <button type="button" @click=${() => removeEl(ei)} title=${this._t("Remove")}><ha-icon icon="mdi:close"></ha-icon></button></span>`;
        const iconElContent = (el, ei, spacing) => {
            const isWeatherIcon = (el.icon || "").toString().trim().toLowerCase() === "weather";
            const iconSourceEntity = (el.entity || "").toString().trim() || entityId;
            const patchEl = (patch, strip) => { const n = { ...el, ...patch }; if (strip) for (const k of strip) delete n[k]; updateEl(ei, n); };
            const EL_INHERIT = { icon_size: ["icon_size", "button_icon_size"], icon_padding: ["icon_padding", "button_icon_padding"] };
            const elCss = (key, label, placeholder) => {
                const ch = EL_INHERIT[key];
                const inherit = ch ? (button[ch[0]] !== undefined && button[ch[0]] !== "" ? button[ch[0]] : container[ch[1]]) : undefined;
                return this._cssTextField({
                    value: el[key], label, placeholder, trim: true, inherit,
                    onCommit: (v) => { const n = { ...el }; if (v) n[key] = v; else delete n[key]; updateEl(ei, n); } });
            };
            return html`${isWeatherIcon ? html`<div class="weather-icon-active">
                    <ha-icon icon="mdi:weather-partly-cloudy" style="--mdc-icon-size:20px;color:var(--primary-color)"></ha-icon>
                    <div class="weather-icon-active-text"><span>${this._t("Weather icon")}</span><span class="weather-icon-active-sub">${this._t(isFc ? "Matches forecast" : "Matches weather")}</span></div>
                    <button type="button" class="icon-weather-btn" @click=${() => patchEl({}, ["icon"])}>${this._t("Remove")}</button></div>`
                : html`<div class="icon-combo">
                    <ha-form style="flex:1;min-width:0" .hass=${this.hass} .data=${{ icon: el.icon || "" }}
                        .schema=${[{ name: "icon", selector: { icon: {} } }]} .computeLabel=${() => ""}
                        @value-changed=${(e) => { e.stopPropagation(); const v = (e.detail && e.detail.value && e.detail.value.icon) || ""; const n = { ...el }; if (v) n.icon = v; else delete n.icon; updateEl(ei, n); }}></ha-form>
                    <button type="button" class="icon-weather-btn" title=${this._t("Weather icon")} @click=${() => patchEl({ icon: "weather" }, ["entity", "attribute"])}><ha-icon icon="mdi:weather-partly-cloudy" style="--mdc-icon-size:18px"></ha-icon></button></div>`}
                ${!isWeatherIcon ? html`${txtForm(el, ei, "entity", [{ name: "entity", selector: { entity: {} } }], "Entity")}
                    ${iconSourceEntity ? txtForm(el, ei, "attribute", [{ name: "attribute", selector: { attribute: { entity_id: iconSourceEntity } } }], "Attribute") : ""}` : ""}
                <div class="clearable-field">
                    <ha-form .hass=${this.hass} .data=${{ icon_path: el.icon_path || "" }} .schema=${[{ name: "icon_path", selector: { text: {} } }]} .computeLabel=${() => this._t(LABELS.icon_path || "Icon folder")}
                        @value-changed=${(e) => { e.stopPropagation(); const v = (e.detail && e.detail.value && e.detail.value.icon_path) || ""; const n = { ...el }; if (v) n.icon_path = v; else delete n.icon_path; updateEl(ei, n); }}></ha-form>
                    ${el.icon_path ? html`<button type="button" class="clear-btn" title=${this._t("Clear")} @click=${() => patchEl({}, ["icon_path"])}><ha-icon icon="mdi:close"></ha-icon></button>` : ""}</div>
                <div class="vcb-grid">${elCss("icon_size", "Size", "auto")}${elCss("icon_padding", "Padding", "auto")}</div>
                ${spacing || ""}
                <div class="toggle-group"><label class="toggle-row"><span>${this._t("Background")}</span>
                    <ha-switch .checked=${el.icon_background === true}
                        @change=${(e) => { const n = { ...el }; if (e.target.checked) n.icon_background = true; else { if (el.icon_background !== undefined) n.icon_background = false; else delete n.icon_background; } updateEl(ei, n); }}></ha-switch></label></div>
                ${el.icon_background === true ? this._renderColorPicker("Color", el.icon_background_color || "", (h, o) => { const n = { ...el }; if (!h) delete n.icon_background_color; else n.icon_background_color = this._serializeColor(h, o); updateEl(ei, n); }) : ""}
                ${this._renderColorPicker("Icon color", el.color || "", (h, o) => patchEl({ color: h && this._serializeColor(h, o) }))}
                <div class="toggle-group"><label class="toggle-row"><span>${this._t("Color thresholds")}</span>
                    <ha-switch .checked=${!!el.color_thresholds} @change=${(e) => patchEl({ color_thresholds: e.target.checked && [{ value: "", color: "#ff9800" }] })}></ha-switch></label></div>
                ${el.color_thresholds ? html`<div class="field-group">
                    ${this._renderThresholdList({ list: el.color_thresholds, swatchDefault: "#ff9800", addColor: "#ff9800", addLabel: "Add threshold", commit: (arr) => patchEl({ color_thresholds: arr }) })}
                    <div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${this._t("Compares the icon's entity or attribute, else the button value.")}</span></div></div>` : ""}`;
        };
        const entitySection = isFc ? "" : buttonForm([{ name: "entity", selector: { entity: {} } }]);
        const emptyNudge = !hasEntity && !isFc ? html`<div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon> ${this._t("Pick an entity.")}</div>` : "";
        const secOpen = this._getSecOpen(containerIdx, idx);
        const setSec = (v) => { this._setSecOpen(containerIdx, idx, v); this.requestUpdate(); };
        const txtField = (txt, ei, key, label, placeholder, keepSpaces) => this._cssTextField({
            value: txt[key], label, placeholder, trim: !keepSpaces,
            inherit: key === "size"
                ? (button.text_size !== undefined && button.text_size !== "" ? button.text_size : container.button_text_size)
                : undefined,
            onCommit: (v) => { const n = { ...txt };
                if (v) n[key] = v; else delete n[key];
                updateEl(ei, n); },
        });
        const txtForm = (txt, ei, key, schema, label) => html`<ha-form .hass=${this.hass} .data=${{ [key]: txt[key] || "" }}
            .schema=${schema} .computeLabel=${() => this._t(label)}
            @value-changed=${(e) => { e.stopPropagation(); const v = e.detail && e.detail.value && e.detail.value[key]; const n = { ...txt }; if (v) n[key] = v; else delete n[key]; updateEl(ei, n); }}></ha-form>`;
        const _isNumericEntity = (eid) => {
            const s = this.hass && this.hass.states && this.hass.states[eid];
            if (!s) return false;
            if (s.attributes && s.attributes.state_class) return true;
            if (s.attributes && s.attributes.device_class === "temperature") return true;
            const v = parseFloat(s.state);
            return isFinite(v);
        };
        const _isNumericAttr = (eid, attr) => {
            const s = this.hass && this.hass.states && this.hass.states[eid];
            if (!s || !attr) return false;
            const v = s.attributes && s.attributes[attr];
            return v != null && isFinite(parseFloat(v));
        };
        const _isTimestamp = (eid, attr) => {
            const s = this.hass && this.hass.states && this.hass.states[eid];
            if (!s) return false;
            const a = s.attributes || {};
            const v = attr && (a[attr] != null || eid.startsWith("weather.")) ? a[attr] : s.state;
            return typeof v === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(v);
        };
        const textElContent = (txt, ei, spacing) => {
            const txtEntityId = (txt.entity || "").toString().trim();
            const fcNumeric = isFc && !txtEntityId && txt.attribute && txt.attribute !== "condition" && txt.attribute !== "datetime";
            let showPrecision = fcNumeric;
            if (!showPrecision && txtEntityId) {
                showPrecision = txt.attribute ? _isNumericAttr(txtEntityId, txt.attribute) : _isNumericEntity(txtEntityId);
            } else if (!showPrecision && !txtEntityId && !isFc && hasEntity) {
                showPrecision = txt.attribute ? _isNumericAttr(entityId, txt.attribute) : _isNumericEntity(entityId);
            }
            const wantsEntity = txtEntityId || txt.source === "entity";
            const dateAttr = !txtEntityId && txt.attribute === "datetime" && (isFc || entityId.startsWith("weather."));
            const isDate = txtEntityId ? _isTimestamp(txtEntityId, txt.attribute)
                : (txt.text == null || txt.text === "") && (dateAttr || (!isFc && _isTimestamp(entityId, txt.attribute || button.attribute)));
            return html`${txtField(txt, ei, "text", "Text", "Static text")}
                ${isFc ? html`<div class="segmented segmented-compact">
                    <button type="button" class=${!wantsEntity ? "active" : ""}
                        @click=${() => { const n = { ...txt }; delete n.entity; delete n.attribute; delete n.source; updateEl(ei, n); }}>${this._t("Forecast")}</button>
                    <button type="button" class=${wantsEntity ? "active" : ""}
                        @click=${() => { const n = { ...txt }; n.source = "entity"; delete n.attribute; updateEl(ei, n); }}>${this._t("Entity")}</button></div>` : ""}
                ${!isFc || wantsEntity ? txtForm(txt, ei, "entity", [{ name: "entity", selector: { entity: {} } }], "Entity") : ""}
                ${txtEntityId ? txtForm(txt, ei, "attribute", [{ name: "attribute", selector: { attribute: { entity_id: txtEntityId } } }], "Attribute")
                    : isFc && !wantsEntity ? txtForm(txt, ei, "attribute", [{ name: "attribute", selector: { select: { mode: "dropdown", options: this._options(FC_TEXT_ATTRIBUTES) } } }], "Show")
                    : !isFc && hasEntity ? txtForm(txt, ei, "attribute", [{ name: "attribute", selector: { attribute: { entity_id: entityId } } }], "Attribute") : ""}
                ${showPrecision ? (() => { const prec = txt.precision !== undefined ? txt.precision : 0;
                    const setPrec = (v) => { const n = { ...txt }; if (v >= 0) n.precision = v; else delete n.precision; updateEl(ei, n); };
                    return this._slider({ value: prec, fallback: 0, min: 0, max: 2, step: 1, int: true, label: "Decimals", onCommit: setPrec });
                })() : ""}
                <div class="vcb-grid">${isDate ? txtField(txt, ei, "format", "Date format", dateAttr && button.forecast !== "hourly" ? "%a, %d" : "%H:%M", true) : txtField(txt, ei, "format", "Custom unit", "", true)}${txtField(txt, ei, "size", "Size", "auto")}</div>
                <div class="segmented segmented-compact">
                    ${[{v:"",l:"Normal"},{v:"500",l:"Medium"},{v:"600",l:"Semibold"},{v:"700",l:"Bold"}].map(o => html`<button type="button" class=${(txt.weight||"")===o.v?"active":""}
                        @click=${()=>{const n={...txt};if(o.v)n.weight=o.v;else delete n.weight;updateEl(ei,n);}}>${this._t(o.l)}</button>`)}</div>
                ${this._renderColorPicker("Text color", txt.color || "", (h, o) => { const n = { ...txt }; if (h) n.color = this._serializeColor(h, o); else delete n.color; updateEl(ei, n); })}
                ${txtForm(txt, ei, "overflow", [{ name: "overflow", selector: { select: { mode: "dropdown", options: this._options(OPT.button_overflow) } } }], "Overflow")}
                ${spacing || ""}
                <div class="toggle-group"><label class="toggle-row"><span>${this._t("Fancy unit")}</span>
                    <ha-switch .checked=${txt.fancy_unit === true} @change=${(e) => { const n = { ...txt }; if (e.target.checked) n.fancy_unit = true; else delete n.fancy_unit; updateEl(ei, n); }}></ha-switch></label></div>`;
        };
        const section = (key, icon, title, content, hidden) => {
            const isOpen = secOpen === key;
            return html`<div class="vcb-section ${hidden ? 'dimmed' : ''}">
                <div class="vcb-section-head ${isOpen ? 'open' : ''}" @click=${() => setSec(isOpen ? null : key)}>
                    <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
                    <ha-icon icon=${icon}></ha-icon>
                    <span class="vcb-section-title">${this._t(title)}</span></div>
                ${isOpen ? html`<div class="vcb-section-body">${content}</div>` : ""}</div>`;};
        const elTypeIcon = (k) => k === "icon" ? "mdi:image-outline" : k === "bar" ? "mdi:chart-bar" : "mdi:text-short";
        const elTitle = (el) => {
            if (el.type === "icon") return (el.icon || "").toString().trim().toLowerCase() === "weather" ? this._t("Weather icon") : ((el.attribute && this._attrName(el.entity || entityId, el.attribute)) || el.icon || this._t("Icon"));
            if (el.type === "bar") { const n = Array.isArray(el.bar_values) ? el.bar_values.length : 0, t = this._t({ curve: "Curve", sun: "Sun path" }[el.bar_shape] || "Bar"); return n > 1 ? this._t("{type} ({n} values)", { type: t, n }) : t; }
            return this._textTitle(button, el);
        };
        const typePicker = html`<div class="button-type-picker">
            <button type="button" class="button-type-btn ${!isFc ? "active" : ""}"
                @click=${() => { const n = { ...button }; delete n.forecast; delete n.forecast_offset; update(n); }}
            ><ha-icon class="button-type-icon ${!isFc ? "active-icon" : ""}" icon="mdi:gauge"></ha-icon>
                <div class="button-type-text"><span class="button-type-name">${this._t("Sensor")}</span><span class="button-type-desc">${this._t("Live entity")}</span></div></button>
            <button type="button" class="button-type-btn ${isFc ? "active" : ""}"
                @click=${() => { const cur = entityId; const ent = (cur && cur.startsWith("weather.")) ? cur : (cardWeatherEntity || cur);
                    const n = { ...button, forecast: "daily", forecast_offset: 0 }; delete n.attribute;
                    if (!Array.isArray(n.elements) || !n.elements.some(e => e && e.type === "text" && Object.keys(e).length > 1)) {
                        n.elements = [{ type: "icon", icon: "weather" }, { type: "text", attribute: "temperature" }];
                    }
                    if (ent) n.entity = ent; update(n); }}
            ><ha-icon class="button-type-icon ${isFc ? "active-icon" : ""}" icon="mdi:calendar-clock"></ha-icon>
                <div class="button-type-text"><span class="button-type-name">${this._t("Forecast")}</span><span class="button-type-desc">${this._t("Weather")}</span></div></button></div>`;
        const fcSettings = isFc && !fcEntityMissing ? html`<div class="segmented">
                    ${[{v:"daily",l:"Daily"},{v:"hourly",l:"Hourly"}].map(o=>html`<button type="button" class=${button.forecast===o.v?"active":""}
                        @click=${()=>update({...button,forecast:o.v,forecast_offset:0})}>${this._t(o.l)}</button>`)}</div>
                ${(()=>{const mx=button.forecast==="hourly"?23:14,lb=button.forecast==="hourly"?"Hours ahead":"Days ahead",
                    hp=button.forecast==="hourly"?(fcOff===0?"Next hour":this._t("+{n}h",{n:fcOff + 1})):(fcOff===0?"Today":fcOff===1?"Tomorrow":this._t("+{n} days",{n:fcOff}));
                    return this._slider({ value: fcOff, fallback: 0, min: 0, max: mx, step: 1, int: true, label: lb, helper: hp,
                        onCommit: (v) => update({ ...button, forecast_offset: v }) });})()}` : null;
        const fcMissingHint = isFc && fcEntityMissing ? html`<div class="button-nudge warning" style="margin-top:var(--origami-e-s2)"><ha-icon icon="mdi:alert-circle-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon> ${this._t("Forecast needs a weather entity.")}</div>` : null;
        let forecastContent = null;
        if (isFc) {
            const fcEntity = buttonForm([{ name: "entity", selector: { entity: { domain: "weather" } } }]);
            forecastContent = html`${fcEntity}${fcMissingHint}${fcSettings}`;
        }
        const hasMarqueeText = elements.some(t => t && t.type === "text" && ((t.overflow) || "").toString().toLowerCase() === "marquee");
        const marqueeContent = hasMarqueeText ? html`<div class="toggle-group"><label class="toggle-row"><span>${this._t("Right-to-left")}</span>
                <ha-switch .checked=${button.marquee_rtl === true} @change=${(e) => { const n = { ...button }; if (e.target.checked) n.marquee_rtl = true; else delete n.marquee_rtl; update(n); }}></ha-switch></label></div>
            ${(() => { const spd = parseFloat(button.marquee_speed) || 30;
                return this._slider({ value: spd, fallback: 30, min: 5, max: 100, step: 5, int: true, label: "Speed",
                    onCommit: (v) => update({ ...button, marquee_speed: v }) });})()}` : null;
        const containerAlign = (container.align || "start").toString().toLowerCase();
        const appearContent = html`${formatPicker}
            <div class="segmented">
                ${[{v:"start",l:"Left|start"},{v:"center",l:"Center"},{v:"end",l:"Right|end"},{v:"spread",l:"Spread"}].map(o => html`<button type="button" class=${(button.align || containerAlign)===o.v?"active":""}
                    @click=${()=>{const n={...button};if(o.v===containerAlign)delete n.align;else n.align=o.v;update(n);}}>${this._t(o.l)}</button>`)}</div>
            <div class="toggle-group">
                <label class="toggle-row"><span>${this._t("Background")}</span><ha-switch .checked=${button.background !== false}
                    @change=${(e) => { const n = { ...button }; if (!e.target.checked) n.background = false; else delete n.background; update(n); }}></ha-switch></label>
                <label class="toggle-row"><span>${this._t("Background image")}</span><ha-switch .checked=${button.background_image === true}
                    @change=${(e) => { const n = { ...button }; if (e.target.checked) n.background_image = true; else { delete n.background_image; delete n.background_image_path; } update(n); }}></ha-switch></label>
                ${button.background !== false ? html`<label class="toggle-row"><span>${this._t("Blurred")}</span><ha-switch .checked=${button.blurred_background === true}
                    @change=${(e) => { const n = { ...button }; if (e.target.checked) n.blurred_background = true; else delete n.blurred_background; update(n); }}></ha-switch></label>` : ""}
                <label class="toggle-row"><span>${this._t("Round shape")}</span><ha-switch .checked=${button.button_round === true}
                    @change=${(e) => { const n = { ...button }; if (e.target.checked) n.button_round = true; else delete n.button_round; update(n); }}></ha-switch></label>
                ${containerScrollable ? "" : html`<label class="toggle-row"><span>${this._t("Shadow")}</span><ha-switch .checked=${button.shadow !== false}
                    @change=${(e) => { const n = { ...button }; if (!e.target.checked) n.shadow = false; else delete n.shadow; update(n); }}></ha-switch></label>`}
                <label class="toggle-row"><span>${this._t("Text shadow")}</span><ha-switch .checked=${button.text_shadow === true}
                    @change=${(e) => { const n = { ...button }; if (e.target.checked) n.text_shadow = true; else delete n.text_shadow; update(n); }}></ha-switch></label></div>
            ${button.background !== false ? this._renderColorPicker("Button color", button.background_color || "", (h, o) => { const next = { ...button }; if (!h) delete next.background_color; else next.background_color = this._serializeColor(h, o); update(next); }) : ""}
            ${button.background_image === true ? this._cssTextField({ value: button.background_image_path, label: "Image path", placeholder: "/local/my-image.jpg", trim: true,
                onCommit: (v) => { const n = { ...button }; if (v) n.background_image_path = v; else delete n.background_image_path; update(n); } }) : ""}
            <div class="vcb-grid">
                ${cssField("width", "Width", "auto")}${cssField("height", "Height", "auto")}
                ${cssField("text_size", "Text size", "auto")}${cssField("padding", "Padding", "auto")}
                ${cssField("inner_gap", "Element gap", "auto")}</div>
            <div class="toggle-group"><label class="toggle-row"><span>${this._t("Color thresholds")}</span>
                <ha-switch .checked=${Array.isArray(button.color_thresholds) && button.color_thresholds.length > 0}
                    @change=${(e) => { const n = { ...button }; if (e.target.checked) n.color_thresholds = [{ value: "", color: "#ff9800" }]; else { delete n.color_thresholds; delete n.color_threshold_entity; delete n.color_threshold_attribute; } update(n); }}></ha-switch></label></div>
            ${Array.isArray(button.color_thresholds) && button.color_thresholds.length > 0 ? html`<div class="field-group">
                <details class="disclosure" @toggle=${this._onDisclosureToggle}><summary><ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon><ha-icon icon="mdi:cog-outline"></ha-icon><span>${this._t("Threshold entity")}</span></summary>
                    <div class="disclosure-body">
                        <ha-form .hass=${this.hass} .data=${{color_threshold_entity:button.color_threshold_entity||""}} .schema=${[{name:"color_threshold_entity",selector:{entity:{}}}]} .computeLabel=${()=>this._t("Entity")}
                            @value-changed=${(e)=>{e.stopPropagation();const v=e.detail&&e.detail.value&&e.detail.value.color_threshold_entity;const n={...button};if(v)n.color_threshold_entity=v;else delete n.color_threshold_entity;update(n);}}></ha-form>
                        ${(button.color_threshold_entity||"").trim()?html`<ha-form .hass=${this.hass} .data=${{color_threshold_attribute:button.color_threshold_attribute||""}} .schema=${[{name:"color_threshold_attribute",selector:{attribute:{entity_id:button.color_threshold_entity}}}]} .computeLabel=${()=>this._t("Attribute")}
                            @value-changed=${(e)=>{e.stopPropagation();const v=e.detail&&e.detail.value&&e.detail.value.color_threshold_attribute;const n={...button};if(v)n.color_threshold_attribute=v;else delete n.color_threshold_attribute;update(n);}}></ha-form>`:""}</div></details>
                ${this._renderThresholdList({ list: button.color_thresholds, swatchDefault: "#ff9800", addColor: "#ff9800", addLabel: "Add threshold",
                    commit: (arr) => update({ ...button, color_thresholds: arr }) })}</div>` : ""}`;
        const gaugeFields = (prefix, obj, commit, extra) => {
            const p = prefix + "_";
            const thresholds = Array.isArray(obj[p+"thresholds"]) ? obj[p+"thresholds"] : [];
            const write = (key, value) => { const n = { ...obj };
                const empty = value === null || value === undefined || value === "" || (Array.isArray(value) && !value.length);
                if (empty) delete n[key]; else n[key] = value; commit(n); };
            const cssFor = (key, text, placeholder) => this._cssTextField({ value: obj[key], label: text, placeholder, trim: true, onCommit: (v) => write(key, v) });
            const hasRange = [obj[p+"range_from"], obj[p+"range_to"]].some(v => v !== undefined && v !== null && String(v) !== "");
            const shape = prefix === "bar" ? obj.bar_shape || "" : "";
            return html`${prefix === "bar" ? html`<div class="field-group"><div class="field-group-label">${this._t("Shape")}</div>
                <div class="segmented">${[{v:"",l:"Straight"},{v:"curve",l:"Curve"},{v:"sun",l:"Sun path"}].map(o=>html`<button type="button" class=${shape===o.v?"active":""} @click=${()=>write("bar_shape", o.v)}>${this._t(o.l)}</button>`)}</div>
                ${shape ? html`<div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${this._t(shape === "curve" ? "Curve bars in neighboring buttons are joined into one line, with each value as a point. All curves in a row share one scale unless Min and Max are set." : "For the sun entity: its path from midnight to midnight, with the horizon as a dashed line. The marker is the sun, and the fill is the part of the day that has passed.")}</span></div>` : ""}</div>` : ""}
                <div class="vcb-grid">${cssFor(p+"min","Min","0")}${cssFor(p+"max","Max","100")}</div>
                <div class="vcb-grid">${prefix==="ring"?html`${cssFor("ring_width","Thickness","4")}${cssFor("ring_gap","Gap","3")}${cssFor("ring_start","Start angle","0")}${cssFor("ring_arc","Arc","360")}`:html`${cssFor("bar_height","Thickness","4")}${cssFor("bar_width","Length","Full width")}`}</div>
                ${extra || ""}
                ${this._renderColorPicker(prefix==="ring"?"Ring color":"Bar color",obj[p+"color"]||"",(h,o)=>{ write(p+"color", h ? this._serializeColor(h,o) : ""); })}
                <div class="field-group">
                    <div class="field-group-label">${this._t("Range")}</div>
                    <div class="vcb-grid">${cssFor(p+"range_from", "From", "start")}${cssFor(p+"range_to", "To", "end")}</div>
                    ${hasRange ? this._renderColorPicker("Range color", obj[p+"range_color"] || "", (h, o) => write(p+"range_color", h ? this._serializeColor(h, o) : "")) : ""}</div>
                ${gaugeValues(p, obj, write, cssFor)}
                <details class="disclosure" @toggle=${this._onDisclosureToggle}><summary><ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon><ha-icon icon="mdi:cog-outline"></ha-icon><span>${this._t("Thresholds")}</span></summary>
                    <div class="disclosure-body">
                        <div class="segmented">${[{v:"solid",l:"Solid"},{v:"segments",l:"Segments"},{v:"gradient",l:"Gradient"}].map(o=>html`<button type="button" class=${(obj[p+"threshold_mode"]||"solid")===o.v?"active":""}
                            @click=${()=>{ write(p+"threshold_mode", o.v==="solid" ? "" : o.v); }}>${this._t(o.l)}</button>`)}</div>
                        ${this._renderThresholdList({ list: thresholds, swatchDefault: "#ff0000", addColor: "#ff9800", addLabel: "Add",
                            commit: (arr) => write(p + "thresholds", arr) })}</div></details>`;};
        const gaugeValues = (p, obj, write, cssFor) => {
            const values = Array.isArray(obj[p+"values"]) && obj[p+"values"].length
                ? obj[p+"values"].map(v => (v && typeof v === "object") ? v : {})
                : [{}];
            const fill = obj[p+"fill"] !== false, needle = obj[p+"needle"] === true, shape = p === "bar_" ? obj.bar_shape : "";
            const markersOn = shape === "curve" || (shape === "sun" ? obj.bar_marker !== false : needle || values.length > 1 || obj[p+"marker"] === true || !fill);
            const commitValues = (arr) => write(p+"values", arr);
            const setValue = (vi, patch) => commitValues(values.map((v, i) => i === vi ? { ...v, ...patch } : v));
            const addValue = () => commitValues([...values, {}]);
            const removeValue = (vi) => { const arr = [...values]; arr.splice(vi, 1); commitValues(arr); };
            const moveValue = (vi, dir) => { const arr = [...values]; const ni = vi + dir;
                if (ni < 0 || ni >= arr.length) return;
                [arr[vi], arr[ni]] = [arr[ni], arr[vi]]; commitValues(arr); };
            const valueTitle = (v, vi) => {
                if ((v.value ?? "") !== "") return this._t("Fixed {value}", { value: v.value });
                const vid = (v.entity || "").toString().trim();
                if (vid) { const st = this.hass && this.hass.states && this.hass.states[vid];
                    const name = (st && st.attributes && st.attributes.friendly_name) || vid;
                    return v.attribute ? `${name} [${this._attrName(vid, v.attribute)}]` : name; }
                if (v.attribute) return `[${this._attrName(entityId, v.attribute, isFc)}]`;
                return this._t(vi === 0 ? (isFc ? "Forecast value" : "Button value") : "New value");
            };
            const valueForm = (v, vi, key, schema, label) => html`<ha-form .hass=${this.hass} .data=${{ [key]: v[key] || "" }}
                .schema=${schema} .computeLabel=${() => this._t(label)}
                @value-changed=${(e) => { e.stopPropagation(); const nv = e.detail && e.detail.value && e.detail.value[key]; setValue(vi, { [key]: nv || "" }); }}></ha-form>`;
            const valueAttr = (v, vi) => {
                const vid = (v.entity || "").toString().trim();
                if (vid) return valueForm(v, vi, "attribute", [{ name: "attribute", selector: { attribute: { entity_id: vid } } }], "Attribute");
                if (isFc) return valueForm(v, vi, "attribute", [{ name: "attribute", selector: { select: { mode: "dropdown", options: this._options(FC_ATTRIBUTES) } } }], "Forecast attribute");
                if (hasEntity) return valueForm(v, vi, "attribute", [{ name: "attribute", selector: { attribute: { entity_id: entityId } } }], "Attribute");
                return "";
            };
            return html`<div class="field-group">
                <div class="field-group-label">${this._t("Values")}</div>
                ${values.map((v, vi) => html`<details class="disclosure" @toggle=${this._onDisclosureToggle}>
                    <summary><ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
                        <ha-icon icon=${v.marker_icon || "mdi:map-marker-outline"}></ha-icon>
                        <span>${valueTitle(v, vi)}</span>
                        ${values.length > 1 ? html`<span class="vcb-reorder" @click=${(e) => { e.preventDefault(); e.stopPropagation(); }}>
                            <button type="button" ?disabled=${vi === 0} @click=${() => moveValue(vi, -1)} title=${this._t("Move up")}><ha-icon icon="mdi:chevron-up"></ha-icon></button>
                            <button type="button" ?disabled=${vi === values.length - 1} @click=${() => moveValue(vi, 1)} title=${this._t("Move down")}><ha-icon icon="mdi:chevron-down"></ha-icon></button>
                            <button type="button" @click=${() => removeValue(vi)} title=${this._t("Remove")}><ha-icon icon="mdi:close"></ha-icon></button></span>` : ""}</summary>
                    <div class="disclosure-body">
                        ${valueForm(v, vi, "entity", [{ name: "entity", selector: { entity: {} } }], "Value entity")}
                        ${valueAttr(v, vi)}
                        ${this._cssTextField({ value: v.value, label: "Fixed value", placeholder: "e.g. 0", trim: true, onCommit: (s) => setValue(vi, { value: s }) })}
                        ${markersOn ? html`${this._renderColorPicker("Marker color", v.marker_color || "", (h, o) => setValue(vi, { marker_color: h ? this._serializeColor(h, o) : "" }))}
                            ${this._cssTextField({ value: v.marker_size, label: "Marker size", placeholder: obj[p+"marker_size"] || "thickness", trim: true, onCommit: (s) => setValue(vi, { marker_size: s }) })}
                            ${valueForm(v, vi, "marker_icon", [{ name: "marker_icon", selector: { icon: {} } }], "Marker icon")}
                            ${v.marker_icon ? this._renderColorPicker("Icon color", v.marker_icon_color || "", (h, o) => setValue(vi, { marker_icon_color: h ? this._serializeColor(h, o) : "" })) : ""}
                            ${p === "ring_" || shape === "curve" ? html`<div class="toggle-group"><label class="toggle-row"><span>${this._t(p === "ring_" ? "Gap in the ring" : "Gap in the line")}</span>
                                <ha-switch .checked=${v.marker_gap === true} @change=${(e) => setValue(vi, { marker_gap: e.target.checked })}></ha-switch></label></div>` : ""}` : ""}</div></details>`)}
                <button type="button" class="ring-threshold-add" @click=${addValue}><ha-icon icon="mdi:plus" style="--mdc-icon-size:14px"></ha-icon> ${this._t("Add value")}</button>
                <div class="toggle-group">${shape === "curve" ? "" : html`<label class="toggle-row"><span>${this._t("Fill")}</span>
                    <ha-switch .checked=${fill} @change=${(e) => write(p+"fill", e.target.checked ? "" : false)}></ha-switch></label>`}
                    ${shape ? html`<label class="toggle-row"><span>${this._t("Marker")}</span>
                    <ha-switch .checked=${obj.bar_marker !== false} @change=${(e) => write("bar_marker", e.target.checked ? "" : false)}></ha-switch></label>`
                    : fill && values.length < 2 && !needle ? html`<label class="toggle-row"><span>${this._t("Marker")}</span>
                    <ha-switch .checked=${obj[p+"marker"] === true} @change=${(e) => write(p+"marker", e.target.checked || "")}></ha-switch></label>` : ""}
                    ${p === "ring_" ? html`<label class="toggle-row"><span>${this._t("Needle")}</span>
                    <ha-switch .checked=${needle} @change=${(e) => write(p+"needle", e.target.checked || "")}></ha-switch></label>` : ""}</div>
                ${fill && values.length > 1 ? html`<div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${this._t("Fill uses the first value; each value gets a marker.")}</span></div>` : ""}
                ${markersOn ? html`<div class="vcb-grid">
                    ${cssFor(p+"marker_size", "Marker size", "thickness")}
                    ${cssFor(p+"marker_icon_size", "Icon size", "auto")}</div>` : ""}</div>`;
        };
        const barElContent = (el, ei, spacing) => gaugeFields("bar", el, (n) => updateEl(ei, n), spacing);
        const isRingType = buttonType === 'ring';
        const ringContent = html`<div class="toggle-group"><label class="toggle-row"><span>${this._t("Enable")}</span>
            <ha-switch .checked=${isRingType} @change=${(e) => { const n = { ...button };
                if (e.target.checked) { n.type = 'ring'; } else { delete n.type; } update(n); }}></ha-switch></label></div>
            ${isRingType ? gaugeFields("ring", button, update) : ""}`;
        const tapContent = html`${buttonForm([{ name: "tap_action", selector: { ui_action: {} } }])}${this._renderSwitchTap(button.tap_action, (a) => { const n = { ...button }; if (a) n.tap_action = a; else delete n.tap_action; update(n); })}`;
        const BUTTON_STYLE_KEYS = ["style","align","background","blurred_background","icon_background","background_color","icon_background_color","padding","text_size","inner_gap","icon_size","icon_padding","width","height","button_round","color_thresholds","color_threshold_entity","color_threshold_attribute","text_shadow","shadow","shadow_color"];
        const hasStyleOverrides = BUTTON_STYLE_KEYS.some(k => button[k] !== undefined && button[k] !== "");
        const elSpacing = (el, ei) => {
            const box = (key, label) => this._cssTextField({
                value: el[key], label, placeholder: "0", trim: true,
                onCommit: (v) => { const n = { ...el }; if (v) n[key] = v; else delete n[key]; updateEl(ei, n); } });
            return html`<div class="vcb-grid">${box("margin", "Margin")}${box("padding", "Padding")}</div>`;
        };
        const elementSection = (el, ei) => {
            const key = `el-${ei}`;
            const isOpen = nestedOpen === key;
            const spacing = elSpacing(el, ei);
            const body = el.type === "icon" ? iconElContent(el, ei, spacing)
                : el.type === "bar" ? barElContent(el, ei, spacing)
                : textElContent(el, ei, spacing);
            return html`<div class="vcb-section">
                <div class="vcb-section-head ${isOpen ? 'open' : ''}" @click=${() => setNested(isOpen ? null : key)}>
                    <ha-icon class="chevron" icon="mdi:chevron-right"></ha-icon>
                    <ha-icon icon=${elTypeIcon(el.type)}></ha-icon>
                    <span class="vcb-section-title">${elTitle(el)}</span>
                    ${elReorder(ei)}</div>
                ${isOpen ? html`<div class="vcb-section-body">${body}</div>` : ""}</div>`;
        };
        const addElBar = html`<div class="vcb-add-el">
            <button type="button" class="add-card-btn" @click=${() => addEl("text")}><ha-icon icon="mdi:text-short"></ha-icon><span>${this._t("Text")}</span></button>
            <button type="button" class="add-card-btn" @click=${() => addEl("icon")}><ha-icon icon="mdi:image-outline"></ha-icon><span>${this._t("Icon")}</span></button>
            <button type="button" class="add-card-btn" @click=${() => addEl("bar")}><ha-icon icon="mdi:chart-bar"></ha-icon><span>${this._t("Bar")}</span></button></div>`;
        const elementsContent = html`
            <div class="vcb-nested-group">${elements.map((el, ei) => elementSection(el, ei))}</div>
            ${addElBar}`;
        const body = html`<div class="vcb">
            ${this._cssTextField({ value: button.name, label: "Name", placeholder: "Optional, shown in this list", trim: true,
                onCommit: (v) => { const n = { ...button }; if (v) n.name = v; else delete n.name; update(n); } })}
            ${typePicker}
            ${entitySection}
            ${emptyNudge}
            ${isFc && forecastContent ? section("forecast", "mdi:calendar-clock", "Forecast", forecastContent) : ""}
            ${section("elements", "mdi:view-agenda-outline", "Elements", elementsContent)}
            ${section("ring", "mdi:circle-outline", "Ring", ringContent, !isRingType)}
            ${this._renderDisclosure("Settings", html`<div class="vcb">
                ${section("appear", "mdi:palette-outline", "Appearance", appearContent)}
                ${marqueeContent ? section("marquee", "mdi:motion-play-outline", "Scrolling", marqueeContent) : ""}
                ${section("pos", "mdi:arrow-all", "Position", this._renderPosition(button, update))}
                ${section("tap", "mdi:gesture-tap", "Tap Action", tapContent)}
                ${section("vis", "mdi:eye-outline", "Visibility", this._renderButtonVisibility(button, containerIdx, idx, update))}
                ${hasStyleOverrides ? html`<button type="button" class="add-card-btn" style="border-style:solid;border-color:rgba(var(--rgb-error-color,211,47,47),0.35);color:var(--error-color);margin-top:var(--origami-e-s3)"
                    @click=${() => { const n = { ...button }; for (const k of BUTTON_STYLE_KEYS) delete n[k]; update(n); }}><ha-icon icon="mdi:restore"></ha-icon><span>${this._t("Reset styles")}</span></button>` : ""}
            </div>`)}
        </div>`;
        return this._renderListRow({ idx, total, expanded, body, title: this._buttonTitle(button),
            onToggle: () => this._toggleButtonExpanded(idx), onMoveUp: () => this._moveButton(containerIdx, idx, -1),
            onMoveDown: () => this._moveButton(containerIdx, idx, 1), onDuplicate: () => this._duplicateButton(containerIdx, idx), onRemove: () => this._removeButton(containerIdx, idx)});}
    _parseColor(raw) {
        const s = (raw || "").toString().trim();
        const m = s.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/i);
        if (m) {
            const hex = `#${parseInt(m[1]).toString(16).padStart(2,"0")}${parseInt(m[2]).toString(16).padStart(2,"0")}${parseInt(m[3]).toString(16).padStart(2,"0")}`;
            return { hex, opacity: m[4] !== undefined ? parseFloat(m[4]) : 1, hasColor: true };}
        if (/^#[0-9a-f]{3,8}$/i.test(s)) return { hex: s.slice(0,7), opacity: 1, hasColor: true };
        return { hex: "#ffffff", opacity: 0, hasColor: false };}
    _serializeColor(hex, opacity) {
        if (opacity >= 1) return hex;
        const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
        return `rgba(${r},${g},${b},${parseFloat(opacity.toFixed(2))})`;}
    _nudgeColorInput(e) {
        const el = e.currentTarget || e.target;
        const v = (el.value || "#ffffff").toLowerCase();
        const b = parseInt(v.slice(5,7),16);
        el.value = v.slice(0,5) + ((b ^ 1) >>> 0).toString(16).padStart(2,"0");}
    _renderColorPicker(label, raw, onWrite) {
        const { hex, opacity, hasColor } = this._parseColor(raw);
        return html`<div class="button-color-box">
                <div class="button-color-row">
                    <ha-icon icon="mdi:palette-outline" style="--mdc-icon-size:15px;color:var(--secondary-text-color);flex-shrink:0"></ha-icon>
                    <span class="button-color-label">${this._t(label)}</span>
                    <input type="color" class="button-color-swatch" .value=${hex}
                        @mousedown=${(e) => this._nudgeColorInput(e)}
                        @input=${(e) => onWrite(e.target.value, opacity || 1)}
                        @change=${(e) => onWrite(e.target.value, opacity || 1)}
                    >
                    ${hasColor ? html`<button type="button" class="button-color-clear" title=${this._t("Clear color")} @click=${() => onWrite("", 1)}
                    ><ha-icon icon="mdi:close" style="--mdc-icon-size:14px"></ha-icon></button>` : ""}</div>
                ${hasColor ? html`<div class="button-color-opacity-row"> <span class="button-color-opacity-label">${this._t("Opacity")}</span> <input type="range" min="0" max="1" step="0.05" class="button-color-opacity"
                            .value=${String(opacity)}
                            @input=${(e) => onWrite(hex, parseFloat(e.target.value))}
                        >
                        <span class="button-color-opacity-val">${Math.round(opacity*100)}%</span></div>
                ` : ""}</div>`;}
    _slider(opts) {
        const { min, max, step = 1, label, helper, statusFn, onCommit, noNumber } = opts;
        const int = opts.int === true;
        const parse = int ? (v) => parseInt(v, 10) : (v) => parseFloat(v);
        const fallbackNum = parse(opts.fallback != null ? opts.fallback : min);
        const fb = isFinite(fallbackNum) ? fallbackNum : min;
        const clamp = (v) => Math.min(max, Math.max(min, isFinite(v) ? v : fb));
        const raw = opts.value != null && opts.value !== "" ? parse(opts.value) : fb;
        const val = clamp(isFinite(raw) ? raw : fb);
        const toPct = (v) => Math.round(((v - min) / (max - min)) * 100);
        const wrapOf = (e) => e.target.closest(".wbk-slider");
        const mirror = (wrap, sel, v) => { const el = wrap && wrap.querySelector(sel); if (el) el.value = v; };
        const onDrag = (e) => {
            const v = parse(e.target.value), wrap = wrapOf(e);
            e.target.style.setProperty("--origami-slider-pct", toPct(v) + "%");
            mirror(wrap, ".wbk-slider-num", v);
            if (statusFn) { const s = wrap && wrap.querySelector(".wbk-slider-status"); if (s) s.textContent = statusFn(v); }
        };
        const onRangeCommit = (e) => onCommit(clamp(parse(e.target.value)));
        const onNumCommit = (e) => {
            const v = clamp(parse(e.target.value));
            const wrap = wrapOf(e), range = wrap && wrap.querySelector(".wbk-slider-range");
            if (range) { range.value = v; range.style.setProperty("--origami-slider-pct", toPct(v) + "%"); }
            onCommit(v);
        };
        const statusText = statusFn ? statusFn(val) : null;
        return html`<div class="wbk-slider">
                <div class="wbk-slider-head">
                    <span class="wbk-slider-label">${this._t(label)}</span>
                    ${noNumber ? "" : html`<input type="number" class="wbk-slider-num" min=${min} max=${max} step=${step}
                        .value=${String(val)} @change=${onNumCommit}>`}</div>
                <input type="range" class="wbk-slider-range" min=${min} max=${max} step=${step}
                    .value=${String(val)} style="--origami-slider-pct:${toPct(val)}%"
                    @input=${onDrag} @change=${onRangeCommit} @click=${onRangeCommit}>
                ${statusText != null ? html`<div class="wbk-slider-status" .textContent=${statusText}></div>` : ""}
                ${helper ? html`<div class="wbk-slider-helper">${this._t(helper)}</div>` : ""}</div>`;}
    _renderSlider(field, label, min, max, step, helper, statusFn) {
        return this._slider({
            value: this._formData[field], fallback: DISPLAY_DEFAULTS[field] != null ? DISPLAY_DEFAULTS[field] : min,
            min, max, step, label, helper, statusFn,
            onCommit: (v) => this._updateField(field, v),
        });}
    _renderLayoutPicker(fmt, onPick) {
        return html`<div class="layout-picker">
            ${["inline", "vertical", "split"].map(f => html`<button type="button"
                    class="layout-card ${fmt === f ? "active" : ""}" @click=${() => onPick(f)}>
                    <div class="lp-fig ${f}">
                        <div class="lp-sq"></div>
                        <div class="lp-txt"><div class="lp-bar lg"></div><div class="lp-bar sm"></div></div>
                    </div></button>`)}</div>`;}
    _renderCompactField(field, placeholder) {
        const current = String(this._formData[field] || ""), label = LABELS[field] || field;
        return html`<div class="compact-field">
                <span class="compact-field-label">${this._t(label)}</span>
                <input
                    type="text"
                    placeholder=${this._t(placeholder)}
                    .value=${current}
                    @change=${(e) => this._updateField(field, e.target.value || "")}
                ></div>`;}
    _renderContainerButtonSettings(container, containerIdx) {
        const uf = (key, value) => this._updateContainerField(containerIdx, key, value);
        const sf = (key, label, placeholder) => this._cssTextField({
            value: container[key], label, placeholder, trim: false,
            onCommit: (v) => uf(key, v || ""),
        });
        const bgActive = !!container.background;
        return html`<div class="vcb">
            <div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${this._t("Defaults for all buttons; each button can override.")}</span></div>
            ${this._renderSubDisclosure("Background", html`<div class="vcb">
                <div class="toggle-group">
                    <label class="toggle-row"><span>${this._t("Background")}</span>
                        <ha-switch .checked=${bgActive}
                            @change=${(e) => uf("background", e.target.checked || "")}
                        ></ha-switch></label>
                    ${bgActive ? html`<label class="toggle-row"><span>${this._t("Blurred")}</span>
                        <ha-switch .checked=${container.button_blurred_background === true}
                            @change=${(e) => { const n = { ...container }; if (e.target.checked) { n.button_blurred_background = true; delete n.scroll_fade; delete n.scroll_fade_size; } else delete n.button_blurred_background; this._updateContainerAt(containerIdx, n); }}
                        ></ha-switch></label>` : ""}
                    <label class="toggle-row"><span>${this._t("Shadow")}</span>
                        <ha-switch .checked=${container.button_shadow !== false}
                            @change=${(e) => uf("button_shadow", e.target.checked ? "" : false)}
                        ></ha-switch></label>
                    <label class="toggle-row"><span>${this._t("Icon background")}</span>
                        <ha-switch .checked=${container.button_icon_background === true}
                            @change=${(e) => uf("button_icon_background", e.target.checked ? true : "")}
                        ></ha-switch></label>
                    </div>
                ${bgActive ? this._renderContainerColorPicker(containerIdx, "button_background_color", "Button color") : ""}
                ${container.button_icon_background === true ? this._renderContainerColorPicker(containerIdx, "button_icon_background_color", "Icon color|background") : ""}</div>`)}
            ${this._renderSubDisclosure("Size & spacing", html`<div class="vcb">
                <div class="vcb-grid">
                    ${sf("button_text_size", "Text size", "auto")}
                    ${sf("button_icon_size", "Icon size", "auto")}
                    ${sf("button_padding", "Button padding", "auto")}
                    ${sf("button_icon_padding", "Icon padding", "auto")}
                    ${sf("button_gap", "Element gap", "auto")}</div></div>`)}</div>`; }
    _renderContentLayoutDisclosure() {
        const isRow = ((this._formData || {}).content_direction || "column") === "row";
        const alignOpts = isRow ? [
            { value: "", label: "Left (default)|start" }, { value: "end", label: "Right|end" },
            { value: "center", label: "Center" }, { value: "between", label: "Space between" },
            { value: "around", label: "Space around" }, { value: "evenly", label: "Space evenly" }
        ] : OPT.content_align;
        const crossOpts = isRow ? [
            { value: "", label: "Top (default)" }, { value: "center", label: "Center" }, { value: "end", label: "Bottom" },
            { value: "stretch", label: "Stretch" }, { value: "baseline", label: "Baseline" }
        ] : [
            { value: "", label: "Stretch (default)" }, { value: "start", label: "Left|start" },
            { value: "center", label: "Center" }, { value: "end", label: "Right|end" }
        ];
        return this._renderDisclosure("Content layout", html`<div class="settings-group">
            <ha-form .hass=${this.hass}
                .data=${{ content_direction: (this._formData || {}).content_direction || "column" }}
                .schema=${[{ name: "content_direction", selector: { select: { mode: "dropdown", options: this._options(OPT.content_direction) } } }]}
                .computeLabel=${this._computeLabel}
                @value-changed=${(e) => { e.stopPropagation(); const v = e.detail && e.detail.value && e.detail.value.content_direction; this._updateField("content_direction", v === "row" ? "row" : ""); }}
            ></ha-form>
            <ha-form .hass=${this.hass}
                .data=${{ content_align: (this._formData || {}).content_align || "" }}
                .schema=${[{ name: "content_align", selector: { select: { mode: "dropdown", options: this._options(alignOpts) } } }]}
                .computeLabel=${() => this._t(isRow ? "Horizontal alignment" : "Vertical alignment")}
                @value-changed=${(e) => { e.stopPropagation(); const v = e.detail && e.detail.value && e.detail.value.content_align; this._updateField("content_align", v || ""); }}
            ></ha-form>
            <ha-form .hass=${this.hass}
                .data=${{ content_align_items: (this._formData || {}).content_align_items || "" }}
                .schema=${[{ name: "content_align_items", selector: { select: { mode: "dropdown", options: this._options(crossOpts) } } }]}
                .computeLabel=${() => this._t(isRow ? "Vertical alignment" : "Horizontal alignment")}
                @value-changed=${(e) => { e.stopPropagation(); const v = e.detail && e.detail.value && e.detail.value.content_align_items; this._updateField("content_align_items", v || ""); }}
            ></ha-form></div>`);
    }
    _renderButtonContainersEditor() {
        const areas = this._getContainers();
        return html`
            <div class="sensor-list">
                ${areas.map((container, ai) => {
                    const expanded = this._expandedContainer === ai;
                    const isCard = !!container.custom_cards;
                    const title = this._containerTitle(container, ai);
                    const label = (container.name || "").toString().trim() || this._t(isCard ? "Card" : "Buttons");
                    const body = expanded ? (isCard ? this._renderCardContainerBody(container, ai) : this._renderButtonContainerBody(container, ai)) : "";
                    return this._renderListRow({
                        idx: ai, total: areas.length, expanded, body,
                        title: html`<span class="row-title-main">${label}</span><span class="row-title-meta">${title}</span>`,
                        onToggle:    () => { this._expandedContainer = this._expandedContainer === ai ? null : ai; this._expandedButton = null; this._expandedCard = null; },
                        onMoveUp:    () => this._moveContainer(ai, -1),
                        onMoveDown:  () => this._moveContainer(ai, 1),
                        onDuplicate: () => this._duplicateContainer(ai),
                        onRemove:    () => this._removeContainer(ai),
                    });
                })}
            </div>
            <div style="display:flex;gap:var(--origami-e-s2)">
                <button type="button" class="add-button-btn" style="flex:1" @click=${() => this._addContainer()}>
                    <ha-icon icon="mdi:plus"></ha-icon>
                    <span>${this._t("Add buttons")}</span></button>
                <button type="button" class="add-card-btn" style="flex:1" @click=${() => this._addCardContainer()}>
                    <ha-icon icon="mdi:plus"></ha-icon>
                    <span>${this._t("Add card")}</span></button></div>
            ${this._renderContentLayoutDisclosure()}`;
    }
    _addContainer() {
        const areas = [...this._getContainers(), {}];
        this._expandedContainer = areas.length - 1;
        this._expandedButton = null;
        this._commitContainers(areas);
    }
    _addCardContainer() {
        const areas = [...this._getContainers(), { custom_cards: [{ type: "entity", entity: "", custom_width: "100%" }] }];
        this._expandedContainer = areas.length - 1;
        this._expandedButton = null;
        this._expandedCard = 0;
        this._commitContainers(areas);
    }
    _renderContainerName(container, containerIdx) {
        return this._cssTextField({ value: container.name, label: "Name", placeholder: "Optional, shown in this list", trim: true, onCommit: (v) => this._updateContainerField(containerIdx, "name", v || "") });
    }
    _renderCardContainerBody(container, containerIdx) {
        return html`
            ${this._renderContainerName(container, containerIdx)}
            ${this._renderContainerCustomCardsEditor(containerIdx)}
            ${this._renderDisclosure("Layer", this._renderLayer(container, containerIdx))}
            ${this._renderDisclosure("Visibility", this._renderContainerVisibility(container, containerIdx))}`;
    }
    _renderLayer(container, containerIdx) {
        const v = String(container.layer || "").toLowerCase(), i = LAYER_STOPS.findIndex((l) => l.value === v);
        return this._slider({ value: (i < 0 ? LAYER_STOPS.length - 1 : i) + 1, min: 1, max: LAYER_STOPS.length, step: 1, int: true, label: "Layer", noNumber: true,
            statusFn: (n) => this._t(LAYER_STOPS[n - 1].label),
            helper: "Further left is further back. On the same layer, containers lower in the list are in front, and containers with a free position are in front of the rest.",
            onCommit: (n) => this._updateContainerField(containerIdx, "layer", n === LAYER_STOPS.length ? "" : LAYER_STOPS[n - 1].value) });
    }
    _moveContainer(idx, delta) {
        const areas = [...this._getContainers()], target = idx + delta;
        if (target < 0 || target >= areas.length) return;
        [areas[idx], areas[target]] = [areas[target], areas[idx]];
        if (this._expandedContainer === idx) this._expandedContainer = target;
        else if (this._expandedContainer === target) this._expandedContainer = idx;
        this._commitContainers(areas);
    }
    _removeContainer(idx) {
        const areas = [...this._getContainers()]; areas.splice(idx, 1);
        if (this._expandedContainer === idx) this._expandedContainer = null;
        else if (typeof this._expandedContainer === "number" && this._expandedContainer > idx) this._expandedContainer--;
        this._expandedButton = null;
        this._commitContainers(areas);
    }
    _duplicateContainer(idx) {
        const areas = [...this._getContainers()];
        const clone = JSON.parse(JSON.stringify(areas[idx]));
        areas.splice(idx + 1, 0, clone);
        this._expandedContainer = idx + 1;
        this._expandedButton = null;
        this._commitContainers(areas);
    }
    _renderContainerColorPicker(containerIdx, key, label) {
        const container = this._getContainers()[containerIdx] || {};
        const raw = (container[key] || "").toString().trim();
        return this._renderColorPicker(label, raw, (h, o) => {
            this._updateContainerField(containerIdx, key, h ? this._serializeColor(h, o) : "");
        });
    }
    _renderButtonContainerBody(container, containerIdx) {
        const list = this._getButtonsForContainer(containerIdx);
        const uf = (key, value) => this._updateContainerField(containerIdx, key, value);
        const layout = (container.layout || "wrap").toString().toLowerCase();
        const isGrid   = layout === "grid";
        const isScroll = layout === "horizontal-scroll" || layout === "vertical-scroll";
        const bgActive = !!container.background;
        const sf = (key, label, placeholder) => this._cssTextField({
            value: container[key], label, placeholder, trim: false,
            onCommit: (v) => uf(key, v || ""),
        });
        const containerSlider = (key, label, min, max, step, helper) => this._slider({
            value: container[key], fallback: min, min, max, step, label, helper,
            onCommit: (v) => uf(key, v),
        });
        const isVScroll = layout === "vertical-scroll";
        const slots = parseInt(container.scroll_count, 10);
        const fixedSlots = Number.isFinite(slots) && slots > 0 ? slots : 0;
        const scrollFade = container.scroll_fade === true;
        const setScrollFade = (on) => {
            const n = { ...container };
            if (on) { n.scroll_fade = true; delete n.button_blurred_background; }
            else { delete n.scroll_fade; delete n.scroll_fade_size; }
            this._updateContainerAt(containerIdx, n);
        };
        const cFmt = buttonStyle(container.button_style);
        const align = (container.align || "start").toString().toLowerCase();
        const alignDropdown = (key, label, options) => html`<ha-form .hass=${this.hass}
                .data=${{ [key]: container[key] || "" }}
                .schema=${[{ name: key, selector: { select: { mode: "dropdown", options: this._options(options) } } }]}
                .computeLabel=${() => this._t(label)}
                @value-changed=${(e) => { e.stopPropagation(); const v = e.detail && e.detail.value && e.detail.value[key]; uf(key, v || ""); }}
            ></ha-form>`;
        const containerContent = html`<div class="vcb">
            ${this._renderSubDisclosure("Arrangement", html`<div class="vcb">
                <div class="segmented">
                    ${OPT.button_container_layout.map(o => html`<button type="button" class=${layout === o.value ? "active" : ""}
                            @click=${() => uf("layout", o.value)}
                        >${this._t(o.label)}</button>`)}</div>
                ${isGrid ? containerSlider("columns", LABELS.button_container_columns, 1, 12, 1) : ""}
                ${isScroll ? html`<div class="segmented segmented-compact">
                    ${OPT.button_container_flow.map(o => html`<button type="button" class=${(fixedSlots ? "fixed" : "flow") === o.value ? "active" : ""}
                            @click=${() => uf("scroll_count", o.value === "fixed" ? (fixedSlots || 3) : "")}
                        >${this._t(o.label)}</button>`)}</div>
                ${fixedSlots ? containerSlider("scroll_count", isVScroll ? "Rows visible" : "Columns visible", 1, 10, 1) : ""}
                ${isVScroll && fixedSlots ? "" : html`<div class="compact-fields">
                    <div class="compact-field"><span class="compact-field-label">${this._t("Height")}</span>
                        <input type="text" placeholder=${isVScroll ? "200px" : this._t("auto")} .value=${container.row_height || ""}
                            @change=${(e) => uf("row_height", e.target.value.trim() || "")}></div></div>`}
                <div class="toggle-group"><label class="toggle-row"><span>${this._t("Fade edges")}</span>
                    <ha-switch .checked=${scrollFade}
                        @change=${(e) => setScrollFade(e.target.checked)}></ha-switch></label></div>
                ${scrollFade ? html`<div class="compact-fields">
                    <div class="compact-field"><span class="compact-field-label">${this._t("Fade size")}</span>
                        <input type="text" placeholder="24px" .value=${container.scroll_fade_size || ""}
                            @change=${(e) => uf("scroll_fade_size", e.target.value.trim() || "")}></div></div>
                <div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${this._t("Blur and fade can't be combined.")}</span></div>` : ""}` : ""}

                <div class="settings-group-label">${this._t("Button style")}</div>
                ${this._renderLayoutPicker(cFmt, (f) => uf("button_style", f === "inline" ? "" : f))}</div>`)}
            ${this._renderSubDisclosure("Alignment", html`<div class="vcb">
                ${alignDropdown("justify_content", isVScroll ? "Buttons vertical" : "Buttons horizontal", isVScroll ? OPT.justify_content_column : OPT.justify_content)}
                ${alignDropdown("align_items", isVScroll ? "Buttons horizontal" : "Buttons vertical", isVScroll ? OPT.align_items_row : OPT.align_items)}
                <div class="settings-group-label">${this._t("Content")}</div>
                <div class="segmented" style="flex-wrap:nowrap">
                    ${OPT.button_container_align.map(o => html`<button type="button" class=${align === o.value ? "active" : ""}
                            @click=${() => uf("align", o.value)}
                        >${this._t(o.label)}</button>`)}</div></div>`)}
            ${this._renderSubDisclosure("Grouping", html`<div class="vcb">
                <div class="toggle-group">
                    <label class="toggle-row"> <span>${this._t(LABELS.button_container_grouped)}</span> <ha-switch .checked=${container.grouped === true}
                            @change=${(e) => { const on = e.target.checked; uf("grouped", on || ""); if (on && !bgActive) { uf("background", true); } }}
                        ></ha-switch></label>
                    ${container.grouped === true ? html`<label class="toggle-row"><span>${this._t("Blurred")}</span>
                        <ha-switch .checked=${container.blurred_background === true}
                            @change=${(e) => uf("blurred_background", e.target.checked || "")}></ha-switch></label>
                    <label class="toggle-row"><span>${this._t("Shadow")}</span>
                        <ha-switch .checked=${container.shadow !== false}
                            @change=${(e) => uf("shadow", e.target.checked ? "" : false)}></ha-switch></label>` : ""}
                    <label class="toggle-row"> <span>${this._t(LABELS.button_container_separator)}</span> <ha-switch .checked=${container.separator === true}
                            @change=${(e) => uf("separator", e.target.checked || "")}></ha-switch></label></div>
                ${container.grouped === true && container.blurred_background === true ? this._slider({ value: container.background_blur, fallback: 10, min: 0, max: 40, step: 1, int: true, label: "Blur",
                    onCommit: (v) => uf("background_blur", v === 10 ? "" : v) }) : ""}
                ${container.grouped === true ? this._renderContainerColorPicker(containerIdx, "background_color", "Group color") : ""}</div>`)}
            ${this._renderSubDisclosure("Background image", html`<div class="vcb">
                ${sf("image", "Image path", "/local/floorplan.png, home or old-home")}
                ${sf("image_dark", "Dark mode image", "/local/home-dark.png")}
                <div class="button-nudge info"><ha-icon icon="mdi:information-outline" style="--mdc-icon-size:14px;flex-shrink:0"></ha-icon><span>${this._t("The picture is as wide as the container, and buttons with a free position sit on top of it. For weather in front of the picture, move the container's Layer further back.")}</span></div></div>`)}
            ${this._renderSubDisclosure("Position and layer", html`${this._renderPosition(container, (n) => this._updateContainerAt(containerIdx, n))}${this._renderLayer(container, containerIdx)}`)}
            ${this._renderSubDisclosure("Spacing", html`<div class="vcb">
                <div class="vcb-grid">
                    ${sf("gap", LABELS.button_container_gap, "auto")}
                    ${sf("padding", LABELS.button_container_padding, "auto")}
                    ${sf("margin", LABELS.button_container_margin, "auto")}
                    ${sf("custom_width", LABELS.button_container_width, "auto")}</div></div>`)}</div>`;
        return html`
            ${this._renderContainerName(container, containerIdx)}
            <div class="sensor-list">
                ${list.map((button, idx) => this._renderButtonRow(button, idx, list.length, containerIdx))}</div>
            <button type="button" class="add-button-btn" @click=${() => this._addButton(containerIdx)}>
                <ha-icon icon="mdi:plus"></ha-icon>
                <span>${this._t("Add button")}</span></button>
            ${this._renderDisclosure("Container", containerContent)}
            ${this._renderDisclosure("Button styles", this._renderContainerButtonSettings(container, containerIdx))}
            ${this._renderDisclosure("Visibility", this._renderContainerVisibility(container, containerIdx))}`;
    }
    _renderPosition(o, commit) {
        const isFree = (o.position || "").toString().toLowerCase() === "custom", anchor = o.position_anchor || "top-left";
        const set = (patch) => { const n = { ...o, ...patch }; for (const k of Object.keys(patch)) if (!patch[k]) delete n[k]; commit(n); };
        return html`<div class="vcb">
            <div class="toggle-group"><label class="toggle-row"><span>${this._t("Free position")}</span>
                <ha-switch .checked=${isFree} @change=${(e) => set(e.target.checked ? { position: "custom", position_anchor: anchor } : { position: "", position_anchor: "", position_x: "", position_y: "" })}></ha-switch></label></div>
            ${isFree ? html`<div class="free-pos-layout">
                <div><div class="settings-group-label">${this._t("Anchor")}</div>
                    <div class="anchor-grid">${["top-left","top-center","top-right","left","center","right","bottom-left","bottom-center","bottom-right"].map(v => html`<button type="button" class="anchor-cell ${anchor === v ? "active" : ""}" title=${this._t(v)}
                        @click=${() => set({ position_anchor: v })}></button>`)}</div></div>
                <div><div class="settings-group-label">${this._t("Offset")}</div><div class="offset-fields">
                    ${["x", "y"].map(a => html`<div class="offset-field"><span class="offset-field-label">${a.toUpperCase()}</span><input type="text" placeholder="0" .value=${String(o["position_" + a] || "")}
                        @change=${(e) => set({ ["position_" + a]: e.target.value.trim() })}></div>`)}</div></div></div>` : ""}</div>`;}
    _renderVisibilityConditions(conditions, commitList) {
        const CONDITION_TYPES = [
            { value: "state", label: "State" },
            { value: "numeric_state", label: "Numeric state" },
            { value: "screen", label: "Screen size" },
            { value: "user", label: "User" },
            { value: "switch", label: "Switch" },
        ];
        const removeCondition = (ci) => {
            const arr = [...conditions]; arr.splice(ci, 1); commitList(arr);
        };
        const updateCondition = (ci, patch) => {
            const arr = [...conditions]; arr[ci] = { ...arr[ci], ...patch }; commitList(arr);
        };
        const boundIsRef = (v) => !!v && typeof v === "object";
        const setBound = (ci, key, value) => {
            const arr = [...conditions]; const n = { ...arr[ci] };
            if (value === undefined) delete n[key]; else n[key] = value;
            arr[ci] = n; commitList(arr);
        };
        const boundField = (c, ci, key, label) => {
            const v = c[key], isRef = boundIsRef(v);
            const patchRef = (patch) => setBound(ci, key, { ...v, ...patch });
            return html`<div class="css-field">
                <span class="css-field-label">${this._t(label)}
                    <button type="button" class="bound-mode ${isRef ? "active" : ""}"
                        title=${this._t(isRef ? "Compare to a number" : "Compare to a forecast value")}
                        @click=${() => setBound(ci, key, isRef ? undefined : { forecast: "daily", attribute: "templow" })}>
                        <ha-icon icon="mdi:link-variant" style="--mdc-icon-size:12px"></ha-icon></button></span>
                ${isRef ? html`<div class="bound-ref">
                    <select @change=${(e) => patchRef({ forecast: e.target.value })}>
                        ${["daily", "hourly"].map(o => html`<option value=${o} ?selected=${(v.forecast || "daily") === o}>${this._t(o)}</option>`)}</select>
                    <select @change=${(e) => patchRef({ attribute: e.target.value })}>
                        ${FC_ATTRIBUTES.map(o => html`<option value=${o.value} ?selected=${v.attribute === o.value}>${this._t(o.label)}</option>`)}</select></div>`
                : html`<input type="text" placeholder="" .value=${v != null ? String(v) : ""}
                    @change=${(e) => { const raw = e.target.value.trim(); setBound(ci, key, raw === "" ? undefined : parseFloat(raw)); }}>`}</div>`;
        };
        const addCondition = () => {
            commitList([...conditions, { condition: "state", entity: "", state: "" }]);
        };
        return html`${conditions.map((c, ci) => {
                const cType = (c.condition || "state") === "state" && String(c.entity || "").startsWith("origami.") ? "switch" : c.condition || "state";
                const onTypeChange = (newType) => {
                    const base = { condition: newType === "switch" ? "state" : newType };
                    if (newType === "switch") { base.entity = "origami.details"; base.state = "on"; }
                    else if (newType === "state") { base.entity = String(c.entity || "").startsWith("origami.") ? "" : c.entity || ""; base.state = ""; }
                    else if (newType === "numeric_state") { base.entity = c.entity || ""; }
                    else if (newType === "screen") { base.media_query = c.media_query || "(min-width: 768px)"; }
                    else if (newType === "user") { base.users = c.users || []; }
                    const arr = [...conditions]; arr[ci] = base; commitList(arr);
                };
                return html`<div class="field-group" style="position:relative">
                    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:var(--origami-e-s2)">
                        <span class="field-group-label" style="margin:0">${this._t("Condition {n}", { n: ci + 1 })}</span>
                        <button type="button" class="ring-threshold-del" title=${this._t("Remove")} @click=${() => removeCondition(ci)}>
                            <ha-icon icon="mdi:close" style="--mdc-icon-size:14px"></ha-icon></button></div>
                    <div class="segmented segmented-compact">
                        ${CONDITION_TYPES.map(o => html`<button type="button"
                            class=${cType === o.value ? "active" : ""}
                            @click=${() => onTypeChange(o.value)}
                        >${this._t(o.label)}</button>`)}</div>
                    ${cType === "state" ? html`<ha-form .hass=${this.hass}
                            .data=${{ entity: c.entity || "" }}
                            .schema=${[{ name: "entity", selector: { entity: {} } }]}
                            .computeLabel=${() => this._t("Entity")}
                            @value-changed=${(e) => { e.stopPropagation(); updateCondition(ci, { entity: (e.detail && e.detail.value && e.detail.value.entity) || "" }); }}
                        ></ha-form>
                        <div class="css-field-row cols-2">
                            <div class="css-field">
                                <span class="css-field-label">${this._t("State")}</span>
                                <input type="text" placeholder="on"
                                    .value=${c.state != null ? String(c.state) : ""}
                                    @change=${(e) => { const v = e.target.value; const arr = [...conditions]; const entry = { ...arr[ci] }; if (v !== "") { entry.state = v; delete entry.state_not; } else { delete entry.state; } arr[ci] = entry; commitList(arr); }}
                                ></div>
                            <div class="css-field">
                                <span class="css-field-label">${this._t("State not")}</span>
                                <input type="text" placeholder=""
                                    .value=${c.state_not != null ? String(c.state_not) : ""}
                                    @change=${(e) => { const v = e.target.value; const arr = [...conditions]; const entry = { ...arr[ci] }; if (v !== "") { entry.state_not = v; delete entry.state; } else { delete entry.state_not; } arr[ci] = entry; commitList(arr); }}
                                ></div></div>` : ""}
                    ${cType === "numeric_state" ? html`<ha-form .hass=${this.hass}
                            .data=${{ entity: c.entity || "" }}
                            .schema=${[{ name: "entity", selector: { entity: {} } }]}
                            .computeLabel=${() => this._t("Entity")}
                            @value-changed=${(e) => { e.stopPropagation(); updateCondition(ci, { entity: (e.detail && e.detail.value && e.detail.value.entity) || "" }); }}
                        ></ha-form>
                        <div class="css-field-row cols-2">
                            ${boundField(c, ci, "above", "Above")}
                            ${boundField(c, ci, "below", "Below")}</div>` : ""}
                    ${cType === "screen" ? html`<div class="css-field">
                            <span class="css-field-label">${this._t("Media query")}</span>
                            <input type="text" placeholder="(min-width: 768px)"
                                .value=${c.media_query || ""}
                                @change=${(e) => updateCondition(ci, { media_query: e.target.value.trim() })}
                            ></div>` : ""}
                    ${cType === "switch" ? html`<div class="css-field-row cols-2">
                            <div class="css-field">
                                <span class="css-field-label">${this._t("Switch")}</span>
                                <input type="text" placeholder="details" .value=${String(c.entity).slice(8)}
                                    @change=${(e) => updateCondition(ci, { entity: `origami.${e.target.value.trim() || "details"}` })}></div>
                            <div class="css-field">
                                <span class="css-field-label">${this._t("Visible when")}</span>
                                <input type="text" placeholder="on" .value=${c.state != null ? String(c.state) : ({ on: "off", off: "on" })[c.state_not] || ""}
                                    @change=${(e) => { const arr = [...conditions]; const entry = { ...arr[ci], state: e.target.value.trim() || "on" }; delete entry.state_not; arr[ci] = entry; commitList(arr); }}></div></div>` : ""}
                    ${cType === "user" ? html`<div class="css-field">
                            <span class="css-field-label">${this._t("User IDs (comma-separated)")}</span>
                            <input type="text" placeholder="abc123, def456"
                                .value=${Array.isArray(c.users) ? c.users.join(", ") : ""}
                                @change=${(e) => updateCondition(ci, { users: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
                            ></div>` : ""}
                </div>`;
            })}
            <button type="button" class="ring-threshold-add" @click=${addCondition}>
                <ha-icon icon="mdi:plus" style="--mdc-icon-size:14px"></ha-icon> ${this._t("Add condition")}</button>
            ${conditions.length > 0 ? html`<div style="font-size:var(--origami-e-f-meta);color:var(--secondary-text-color);line-height:1.4;margin-top:var(--origami-e-s2)">
                ${this._t("All conditions must be met to be visible.")}</div>` : ""}`;}
    _renderContainerVisibility(container, containerIdx) {
        const conditions = Array.isArray(container.visibility) ? container.visibility : [];
        return this._renderVisibilityConditions(conditions, (arr) => {
            const n = { ...container };
            if (arr.length) n.visibility = arr; else delete n.visibility;
            this._updateContainerAt(containerIdx, n);
        });}
    _renderButtonVisibility(button, containerIdx, idx, update) {
        const conditions = Array.isArray(button.visibility) ? button.visibility : [];
        return this._renderVisibilityConditions(conditions, (arr) => {
            const n = { ...button };
            if (arr.length) n.visibility = arr; else delete n.visibility;
            update(n);
        });}
    _renderImagesPanel() {
        const c = this._formData;
        const mode = c.background_mode;
        const showBgFilters = mode === "images" || mode === "default";
        const cardThresholds = Array.isArray(c.background_thresholds) ? c.background_thresholds : [];
        const brightnessStatus = (v) => {
            const pct = Math.round(v * 100);
            if (v < 0.5) return `${pct}% — ${this._t("Very dark")}`;
            if (v < 0.8) return `${pct}% — ${this._t("Dimmed")}`;
            if (v < 0.95) return `${pct}% — ${this._t("Slightly dimmed")}`;
            if (v >= 0.95 && v <= 1.05) return this._t("Default brightness");
            if (v < 1.2) return `${pct}% — ${this._t("Slightly brighter")}`;
            if (v < 1.5) return `${pct}% — ${this._t("Bright")}`;
            return `${pct}% — ${this._t("Very bright")}`;
        };
        const saturationStatus = (v) => {
            const pct = Math.round(v * 100);
            if (v === 0) return this._t("Grayscale");
            if (v < 0.4) return `${pct}% — ${this._t("Desaturated")}`;
            if (v < 0.8) return `${pct}% — ${this._t("Muted colors")}`;
            if (v >= 0.95 && v <= 1.05) return this._t("Default intensity");
            if (v < 1.4) return `${pct}% — ${this._t("Vivid colors")}`;
            if (v < 1.8) return `${pct}% — ${this._t("Very vivid")}`;
            return `${pct}% — ${this._t("Maximum saturation")}`;
        };
        const blurStatus = (v) => {
            if (v === 0) return this._t("No blur");
            if (v <= 2) return `${v}px — ${this._t("Subtle")}`;
            if (v <= 6) return `${v}px — ${this._t("Soft")}`;
            if (v <= 12) return `${v}px — ${this._t("Strong")}`;
            return `${v}px — ${this._t("Heavy")}`;
        };
        const fx = (key, label, sub, def = true) => {
            const on = def ? c[key] !== false : c[key] === true;
            return html`<label class="toggle-row"><span>${this._t(label)}</span><ha-switch .checked=${on}
                @change=${(e) => this._updateField(key, e.target.checked === def ? "" : e.target.checked)}></ha-switch></label>${on && sub ? html`<div class="toggle-sub">${sub}</div>` : ""}`;
        };
        return html`
            <div class="fc-box" style="margin-top:0">
                <ha-form
                    .hass=${this.hass}
                    .data=${{ background_mode: mode }}
                    .schema=${[{ name: "background_mode", selector: { select: { mode: "dropdown", options: this._options(OPT.visual_mode) } } }]}
                    .computeLabel=${this._computeLabel}
                    @value-changed=${(e) => { e.stopPropagation(); const v = e.detail && e.detail.value && e.detail.value.background_mode; if (v && v !== mode) this._setVisualMode(v); }}
                ></ha-form>
            </div>
            ${mode === "color" || mode === "images" ? html`<div class="fc-box">
                ${this._renderColorPicker("Card color", c.background_color || "", (h, o) => this._updateField("background_color", h ? this._serializeColor(h, o) : ""))}
                ${this._renderColorPicker(c.color_mode === "dark" || c.color_mode === "light" ? "Night color" : "Dark mode color", c.background_color_dark || "", (h, o) => this._updateField("background_color_dark", h ? this._serializeColor(h, o) : ""))}
                <div class="toggle-group"><label class="toggle-row"><span>${this._t("Color thresholds")}</span>
                    <ha-switch .checked=${cardThresholds.length > 0}
                        @change=${(e) => { if (e.target.checked) this._patch({ background_thresholds: [{ value: "", color: "#ff9800" }] });
                            else this._patch({}, { strip: CARD_THRESHOLD_KEYS }); }}></ha-switch></label></div>
                ${cardThresholds.length ? html`
                    <ha-form .hass=${this.hass} .data=${{ background_threshold_entity: c.background_threshold_entity || "" }}
                        .schema=${[{ name: "background_threshold_entity", selector: { entity: {} } }]} .computeLabel=${() => this._t("Entity")} .computeHelper=${() => this._t("Leave empty to follow the card's weather")}
                        @value-changed=${(e) => { e.stopPropagation(); this._updateField("background_threshold_entity", (e.detail && e.detail.value && e.detail.value.background_threshold_entity) || ""); }}></ha-form>
                    ${(c.background_threshold_entity || "").trim() ? html`<ha-form .hass=${this.hass} .data=${{ background_threshold_attribute: c.background_threshold_attribute || "" }}
                        .schema=${[{ name: "background_threshold_attribute", selector: { attribute: { entity_id: c.background_threshold_entity } } }]} .computeLabel=${() => this._t("Attribute")}
                        @value-changed=${(e) => { e.stopPropagation(); this._updateField("background_threshold_attribute", (e.detail && e.detail.value && e.detail.value.background_threshold_attribute) || ""); }}></ha-form>` : ""}
                    ${this._renderThresholdList({ list: cardThresholds, swatchDefault: "#ff9800", addColor: "#ff9800", addLabel: "Add threshold", dark: true,
                        commit: (arr) => { if (arr && arr.length) this._patch({ background_thresholds: arr }); else this._patch({}, { strip: ["background_thresholds"] }); } })}` : ""}</div>` : ""}
            ${mode === "images" ? this._renderDisclosure("Weather images", html`
                <div class="settings-group">
                    ${this._renderClearableText("weather_image_path")}
                    ${this._renderClearableText("weather_image_path_dark")}
                    ${this._imagesHint(c)}
                    ${this._renderForm([{ name: "weather_image_type", selector: { select: { mode: "dropdown", options: this._options(OPT.weather_image_type) } } }])}
                    <div class="toggle-group">${fx("weather_image_front", "In front of the sun, the moon and the stars", null, false)}</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:var(--origami-e-s2);margin-top:var(--origami-e-s3)">
                    ${this._renderSlider("bg_blur", LABELS.bg_blur, 0, 20, 1, null, blurStatus)}
                </div>`) : ""}
            ${this._renderDisclosure("Gradient layer", html`<div class="settings-group">
                <div class="toggle-group"><label class="toggle-row"><span>${this._t("Show gradient")}</span>
                    <ha-switch .checked=${c.gradient === true}
                        @change=${(e) => e.target.checked ? this._patch({ gradient: true, gradient_color_2: c.gradient_color_2 || "rgba(0,0,0,0.6)" }) : this._updateField("gradient", "")}></ha-switch></label></div>
                ${c.gradient === true ? html`<div class="compact-field">
                    <span class="compact-field-label">${this._t("Type")}</span>
                    <div class="segmented segmented-compact">
                        <button type="button" class=${c.gradient_type !== "radial" ? "active" : ""} @click=${() => this._updateField("gradient_type", "")}>${this._t("Linear")}</button>
                        <button type="button" class=${c.gradient_type === "radial" ? "active" : ""} @click=${() => this._updateField("gradient_type", "radial")}>${this._t("Radial")}</button>
                    </div></div>
                ${c.gradient_type === "radial" ? html`${this._renderSlider("gradient_x", "Center X", 0, 100, 1)}${this._renderSlider("gradient_y", "Center Y", 0, 100, 1)}` : this._renderSlider("gradient_angle", "Angle", 0, 360, 1)}
                ${this._renderColorPicker("Start color", c.gradient_color_1 || "", (h, o) => this._updateField("gradient_color_1", h ? this._serializeColor(h, o) : ""))}
                ${this._renderSlider("gradient_stop_1", "Start position", 0, 100, 1)}
                ${this._renderColorPicker("End color", c.gradient_color_2 || "", (h, o) => this._updateField("gradient_color_2", h ? this._serializeColor(h, o) : ""))}
                ${this._renderSlider("gradient_stop_2", "End position", 0, 100, 1)}` : ""}</div>`)}
            ${this._renderDisclosure("Color settings", html`
                <div class="fc-box" style="margin-top:0">
                    ${this._renderForm([{ name: "color_mode", selector: { select: { mode: "dropdown", options: this._options(OPT.color_mode) } } }])}
                    ${showBgFilters && c.color_mode !== "theme" && c.color_mode !== "dark" ? html`<div class="toggle-group"><label class="toggle-row"><span>${this._t("Adapt to dark theme")}</span>
                        <ha-switch .checked=${c.dark_theme_adaptation !== false}
                            @change=${(e) => this._updateField("dark_theme_adaptation", e.target.checked ? "" : false)}></ha-switch></label></div>` : ""}
                </div>
                ${showBgFilters ? html`<div style="display:flex;flex-direction:column;gap:var(--origami-e-s2)">
                ${this._renderSlider("bg_brightness", LABELS.bg_brightness, 0.3, 1.7, 0.05, null, brightnessStatus)}
                ${this._renderSlider("bg_saturation", LABELS.bg_saturation, 0, 2, 0.05, null, saturationStatus)}
                ${this._renderSlider("bg_blend", LABELS.bg_blend, 0, 100, 1)}</div>` : ""}`)}
            ${this._renderDisclosure("Animation effects", html`<div class="settings-group">
                <div class="toggle-group">
                ${fx("animations", "Animations")}
                ${c.animations !== false ? html`
                ${fx("background_haze", "Background haze", null, mode === "default")}
                ${fx("precipitation_effects", "Precipitation", this._renderSlider("precipitation_speed", "Speed", 0.25, 4, 0.05))}
                ${fx("cloud_effects", "Clouds", this._cssTextField({ value: c.cloud_image_path, label: "Cloud image", placeholder: "/local/cloud.png", onCommit: (v) => this._updateField("cloud_image_path", v) }))}
                ${fx("mist_effects", "Mist", html`<div style="display:flex;flex-direction:column;gap:var(--origami-e-s2)">${this._renderSlider("mist_density", "Thickness", 0.25, 2, 0.05)}${this._renderSlider("mist_size", "Size", 0.25, 2, 0.05)}</div>`, c.cloud_effects !== false)}
                ${fx("night_sky_effects", "Stars")}
                ${fx("bird_effects", "Birds", this._renderSlider("bird_density", "Frequency", 0.25, 4, 0.25))}
                ${fx("balloon_effects", "Balloon", this._renderSlider("balloon_density", "Frequency", 0.25, 4, 0.25))}
                ${fx("plane_effects", "Planes", this._renderSlider("plane_density", "Frequency", 0.25, 4, 0.25))}` : ""}</div></div>`)}
            `;}
    _renderCardFrameToggle() {
        const c = this._formData || {};
        const frame = c.card_frame !== false;
        const fw = c.full_width === true;
        const ef = c.edge_fade === true;
        return html`<div class="field-group">
            <div class="toggle-group"><label class="toggle-row"><span>${this._t("Card frame")}</span>
                <ha-switch .checked=${frame}
                    @change=${(e) => this._updateField("card_frame", e.target.checked ? "" : false)}></ha-switch></label></div>
            <div class="toggle-group"><label class="toggle-row"><span>${this._t("Full width")}</span>
                <ha-switch .checked=${fw}
                    @change=${(e) => this._updateField("full_width", e.target.checked ? true : "")}></ha-switch></label></div>
            ${fw ? html`<div class="compact-fields" style="margin-top:var(--origami-e-s1)">
                <div class="compact-field">
                    <span class="compact-field-label">${this._t("Side gap")}</span>
                    <input type="text" placeholder=${this._t("auto")}
                        .value=${c.full_width_margin || ""}
                        @change=${(e) => this._updateField("full_width_margin", e.target.value.trim() || "")}></div></div>` : ""}
            <div class="toggle-group"><label class="toggle-row"><span>${this._t("Fade edges")}</span>
                <ha-switch .checked=${ef}
                    @change=${(e) => this._updateField("edge_fade", e.target.checked ? true : "")}></ha-switch></label></div>
            ${ef ? html`<div class="compact-fields" style="margin-top:var(--origami-e-s1)">
                <div class="compact-field">
                    <span class="compact-field-label">${this._t("Fade size")}</span>
                    <input type="text" placeholder="10%"
                        .value=${c.edge_fade_size || ""}
                        @change=${(e) => this._updateField("edge_fade_size", e.target.value.trim() || "")}></div></div>` : ""}
            </div>`;}
    render() {
        if (!this.hass || !this._config) return html``;
        return html`${this._renderEntityField("weather_entity", { domain: "weather", label: "Weather entity" })}
            <ha-expansion-panel
                outlined
                .expanded=${this._openPanel === "layouts"}
                @expanded-changed=${(e) => this._onPanelToggle("layouts", e.detail.expanded)}
            >
                <div slot="header" class="panel-header">
                    <ha-icon icon="mdi:view-dashboard-outline"></ha-icon>
                    <span>${this._t("Layouts")}</span></div>
                ${this._renderLayoutsPanel()}</ha-expansion-panel>
            <ha-expansion-panel
                outlined
                .expanded=${this._openPanel === "card_settings"}
                @expanded-changed=${(e) => this._onPanelToggle("card_settings", e.detail.expanded)}
            >
                <div slot="header" class="panel-header">
                    <ha-icon icon="mdi:cog-outline"></ha-icon>
                    <span>${this._t("General")}</span></div>
                ${this._renderDisclosure("Layout", html`<div class="settings-group">
                    ${this._renderCardStyleSegmented()}
                    ${this._renderOffsetPicker()}
                    ${this._renderCardFrameToggle()}</div>`)}
                ${this._renderDisclosure("Sun & Moon", this._renderSunMoonPanel())}
                ${this._renderDisclosure("Custom icons", html`<div class="settings-group">
                    ${this._renderClearableText("icon_path")}</div>`)}
                ${this._renderDisclosure("Tap action", html`<div class="settings-group">
                    ${this._renderForm([{ name: "card_tap_action", selector: { ui_action: {} } }])}
                    ${this._renderSwitchTap(this._formData.card_tap_action, (a) => this._updateField("card_tap_action", a || ""))}
                    <div class="toggle-group">
                        <label class="toggle-row"><span>${this._t("Fade containers in and out")}</span><ha-switch .checked=${this._formData.visibility_fade === true}
                            @change=${(e) => this._updateField("visibility_fade", e.target.checked || "")}></ha-switch></label>
                        <label class="toggle-row"><span>${this._t("Remember switches on this device")}</span><ha-switch .checked=${this._formData.remember_switches === true}
                            @change=${(e) => this._updateField("remember_switches", e.target.checked || "")}></ha-switch></label></div></div>`)}
                ${this._renderDisclosure("CSS", html`<div class="settings-group">
                    ${this._renderForm([{ name: "css", selector: { text: { multiline: true } } }])}</div>`)}</ha-expansion-panel>
            <ha-expansion-panel
                outlined
                .expanded=${this._openPanel === "images"}
                @expanded-changed=${(e) => this._onPanelToggle("images", e.detail.expanded)}
            >
                <div slot="header" class="panel-header">
                    <ha-icon icon="mdi:image-outline"></ha-icon>
                    <span>${this._t("Background")}</span></div>
                ${this._renderImagesPanel()}</ha-expansion-panel>
            <ha-expansion-panel
                outlined
                .expanded=${this._openPanel === "buttons"}
                @expanded-changed=${(e) => this._onPanelToggle("buttons", e.detail.expanded)}
            >
                <div slot="header" class="panel-header">
                    <ha-icon icon="mdi:checkbox-multiple-blank-outline"></ha-icon>
                    <span>${this._t("Content")}</span></div>
                ${this._renderButtonContainersEditor()}</ha-expansion-panel>`;}}
if (!customElements.get(EDITOR_NAME)) {
    customElements.define(EDITOR_NAME, WeatherCardEditor);}
