// JSON LIBRARY
if (typeof JSON !== "object") { JSON = {} } (function () { "use strict"; var rx_one = /^[\],:{}\s]*$/; var rx_two = /\\(?:["\\\/bfnrt]|u[0-9a-fA-F]{4})/g; var rx_three = /"[^"\\\n\r]*"|true|false|null|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?/g; var rx_four = /(?:^|:|,)(?:\s*\[)+/g; var rx_escapable = /[\\"\u0000-\u001f\u007f-\u009f\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g; var rx_dangerous = /[\u0000\u00ad\u0600-\u0604\u070f\u17b4\u17b5\u200c-\u200f\u2028-\u202f\u2060-\u206f\ufeff\ufff0-\uffff]/g; function f(n) { return (n < 10) ? "0" + n : n } function this_value() { return this.valueOf() } if (typeof Date.prototype.toJSON !== "function") { Date.prototype.toJSON = function () { return isFinite(this.valueOf()) ? (this.getUTCFullYear() + "-" + f(this.getUTCMonth() + 1) + "-" + f(this.getUTCDate()) + "T" + f(this.getUTCHours()) + ":" + f(this.getUTCMinutes()) + ":" + f(this.getUTCSeconds()) + "Z") : null }; Boolean.prototype.toJSON = this_value; Number.prototype.toJSON = this_value; String.prototype.toJSON = this_value } var gap; var indent; var meta; var rep; function quote(string) { rx_escapable.lastIndex = 0; return rx_escapable.test(string) ? "\"" + string.replace(rx_escapable, function (a) { var c = meta[a]; return typeof c === "string" ? c : "\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4) }) + "\"" : "\"" + string + "\"" } function str(key, holder) { var i; var k; var v; var length; var mind = gap; var partial; var value = holder[key]; if (value && typeof value === "object" && typeof value.toJSON === "function") { value = value.toJSON(key) } if (typeof rep === "function") { value = rep.call(holder, key, value) } switch (typeof value) { case "string": return quote(value); case "number": return (isFinite(value)) ? String(value) : "null"; case "boolean": case "null": return String(value); case "object": if (!value) { return "null" } gap += indent; partial = []; if (Object.prototype.toString.apply(value) === "[object Array]") { length = value.length; for (i = 0; i < length; i += 1) { partial[i] = str(i, value) || "null" } v = partial.length === 0 ? "[]" : gap ? ("[\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "]") : "[" + partial.join(",") + "]"; gap = mind; return v } if (rep && typeof rep === "object") { length = rep.length; for (i = 0; i < length; i += 1) { if (typeof rep[i] === "string") { k = rep[i]; v = str(k, value); if (v) { partial.push(quote(k) + ((gap) ? ": " : ":") + v) } } } } else { for (k in value) { if (Object.prototype.hasOwnProperty.call(value, k)) { v = str(k, value); if (v) { partial.push(quote(k) + ((gap) ? ": " : ":") + v) } } } } v = partial.length === 0 ? "{}" : gap ? "{\n" + gap + partial.join(",\n" + gap) + "\n" + mind + "}" : "{" + partial.join(",") + "}"; gap = mind; return v } } if (typeof JSON.stringify !== "function") { meta = { "\b": "\\b", "\t": "\\t", "\n": "\\n", "\f": "\\f", "\r": "\\r", "\"": "\\\"", "\\": "\\\\" }; JSON.stringify = function (value, replacer, space) { var i; gap = ""; indent = ""; if (typeof space === "number") { for (i = 0; i < space; i += 1) { indent += " " } } else if (typeof space === "string") { indent = space } rep = replacer; if (replacer && typeof replacer !== "function" && (typeof replacer !== "object" || typeof replacer.length !== "number")) { throw new Error("JSON.stringify") } return str("", { "": value }) } } if (typeof JSON.parse !== "function") { JSON.parse = function (text, reviver) { var j; function walk(holder, key) { var k; var v; var value = holder[key]; if (value && typeof value === "object") { for (k in value) { if (Object.prototype.hasOwnProperty.call(value, k)) { v = walk(value, k); if (v !== undefined) { value[k] = v } else { delete value[k] } } } } return reviver.call(holder, key, value) } text = String(text); rx_dangerous.lastIndex = 0; if (rx_dangerous.test(text)) { text = text.replace(rx_dangerous, function (a) { return ("\\u" + ("0000" + a.charCodeAt(0).toString(16)).slice(-4)) }) } if (rx_one.test(text.replace(rx_two, "@").replace(rx_three, "]").replace(rx_four, ""))) { j = eval("(" + text + ")"); return (typeof reviver === "function") ? walk({ "": j }, "") : j } throw new SyntaxError("JSON.parse") } } }());
//

// Fresh start
app.project.close(CloseOptions.DO_NOT_SAVE_CHANGES);
app.newProject();

var cache = {}

var dataFile = File("___TMPLT_CONFIG_FILE___")
var config = {}
var animation_duration = 0.3

if (dataFile.open("r")) {
    dataFile.encoding = "utf-8"
    var data = dataFile.read()
    config = JSON.parse(data)
    dataFile.close()
}

panelsData = config["panels"]
for (var i = 0; i < panelsData.length; ++i) {
    var panel = panelsData[i]
    generatePanel(panel)
}

function get_resource(path) {
    if (path in cache) {
        return app.project.itemByID(cache[path])
    } else {
        var item = app.project.importFile(new ImportOptions(new File(path)))
        cache[path] = item.id
        return item
    }
}

function generatePanel(p) {
    var duration = p["duration"]
    var width = p["width"]
    var ps = p["panels"]

    var comp = app.project.items.addComp(p["name"], 1920, 1080, 1, ps.length * duration, 30)
    var root = comp.layers.addNull(comp.duration)

    var bg = p["background"]
    if (bg) {
        var item = get_resource(bg)
        var l = comp.layers.add(item, comp.duration)
        l.parent = root
    }

    for (var i = 0; i < ps.length; ++i) {
        var item = app.project.importFile(new ImportOptions(new File(ps[i])))
        var l = comp.layers.add(item, duration)
        l.parent = root
        l.inPoint = i * duration

        // In motion
        if (i !== 0) {
            l.opacity.setValueAtTime(l.inPoint, 0)
            l.opacity.setValueAtTime(l.inPoint + 0.1, 100)
        }
        // Out motion
        if (i !== ps.length - 1) {
            l.opacity.setValueAtTime(l.outPoint - 0.1, 100)
            l.opacity.setValueAtTime(l.outPoint, 0)
        }
    }

    var img = p["image"]
    if (img) {
        var item = get_resource(img)
        var l = comp.layers.add(item, comp.duration)
        l.parent = root
    }
    if (p["is_fight"]) {
        // Fight section panel use fade-in fade-out animation
        root.opacity.setValueAtTime(root.inPoint, 0)
        root.opacity.setValueAtTime(root.inPoint + animation_duration, 100)

        root.opacity.setValueAtTime(root.outPoint - animation_duration, 100)
        root.opacity.setValueAtTime(root.outPoint, 0)
    } else {
        // Create translation animations
        var pos = root.position.value
        root.position.setValueAtTime(root.inPoint, [pos[0] - width, pos[1]])
        root.position.setValueAtTime(root.inPoint + animation_duration, pos)

        root.position.setValueAtTime(root.outPoint - animation_duration, pos)
        root.position.setValueAtTime(root.outPoint, [pos[0] - width, pos[1]])
    }

    var render = app.project.renderQueue.items.add(comp)
    render.outputModule(1).applyTemplate("TransparentBackground")

    var out = p["output"]
    var folder = out.split('/').slice(0, -1).join('/')
    var filename = out.split('/').slice(-1).join('/')
    var omSettings = {
        "Output File Info": {
            "Base Path": folder,
            "File Name": filename
        }
    }
    render.outputModule(1).setSettings(omSettings)
}

app.project.renderQueue.render()