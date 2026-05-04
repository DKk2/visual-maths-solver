import Types "../types/trigonometry";
import Common "../types/common";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Text "mo:core/Text";

module {
  let pi : Float = 3.141592653589793;

  public func solve(func_ : Text, angle : Float, unit : Text) : Types.TrigResult {
    // Convert to radians
    let rad : Float = if (unit == "degrees") { angle * pi / 180.0 } else { angle };

    // Compute trig value
    let value : Float = switch (func_) {
      case "sin" { Float.sin(rad) };
      case "cos" { Float.cos(rad) };
      case "tan" { Float.sin(rad) / Float.cos(rad) };
      case "cot" { Float.cos(rad) / Float.sin(rad) };
      case "sec" { 1.0 / Float.cos(rad) };
      case "csc" { 1.0 / Float.sin(rad) };
      case _ { Float.sin(rad) };
    };

    // Unit circle point
    let unitCirclePoint : Types.UnitCirclePoint = {
      x = Float.cos(rad);
      y = Float.sin(rad);
    };

    // Wave graph: 20 points from 0 to 2*pi
    let waveGraphPoints : [Common.Point] = Array.tabulate<Common.Point>(21, func(i) {
      let t = i.toFloat() * 2.0 * pi / 20.0;
      let yVal : Float = switch (func_) {
        case "sin" { Float.sin(t) };
        case "cos" { Float.cos(t) };
        case "tan" {
          let cosT = Float.cos(t);
          if (Float.abs(cosT) < 0.001) { 0.0 } else { Float.sin(t) / cosT };
        };
        case "cot" {
          let sinT = Float.sin(t);
          if (Float.abs(sinT) < 0.001) { 0.0 } else { Float.cos(t) / sinT };
        };
        case "sec" {
          let cosT = Float.cos(t);
          if (Float.abs(cosT) < 0.001) { 0.0 } else { 1.0 / cosT };
        };
        case "csc" {
          let sinT = Float.sin(t);
          if (Float.abs(sinT) < 0.001) { 0.0 } else { 1.0 / sinT };
        };
        case _ { Float.sin(t) };
      };
      { x = t; y = yVal };
    });

    let radText = formatFloat(rad);
    let angleText = formatFloat(angle);
    let valText = formatFloat(value);
    let unitLabel = if (unit == "degrees") { angleText # "\u{00B0}" } else { radText # " rad" };

    let steps : [Common.Step] = [
      { step = 1; description = "Convert angle to radians"; latex = angleText # (if (unit == "degrees") { "^\\circ \\times \\frac{\\pi}{180} = " # radText # " \\text{ rad}" } else { " \\text{ rad (already)}" }) },
      { step = 2; description = "Apply definition of " # func_ # "(\u{03B8})"; latex = func_ # "(" # radText # ")" },
      { step = 3; description = "Evaluate using unit circle"; latex = "\\cos(" # radText # ") = " # formatFloat(unitCirclePoint.x) # ", \\sin(" # radText # ") = " # formatFloat(unitCirclePoint.y) },
      { step = 4; description = "Unit circle position"; latex = "(" # formatFloat(unitCirclePoint.x) # ", " # formatFloat(unitCirclePoint.y) # ")" },
      { step = 5; description = "Result"; latex = func_ # "(" # unitLabel # ") = " # valText },
    ];

    { steps; value; unitCirclePoint; waveGraphPoints };
  };

  func formatFloat(f : Float) : Text {
    let s = f.format(#fix (6 : Nat8));
    if (s.contains(#char '.')) {
      var t = s;
      label trimLoop loop {
        if (t.endsWith(#text "0")) {
          t := switch (t.stripEnd(#text "0")) { case (?r) r; case null t };
        } else if (t.endsWith(#text ".")) {
          t := switch (t.stripEnd(#text ".")) { case (?r) r; case null t };
          break trimLoop;
        } else {
          break trimLoop;
        };
      };
      t;
    } else { s };
  };
};
