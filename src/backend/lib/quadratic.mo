import Types "../types/quadratic";
import Common "../types/common";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Text "mo:core/Text";

module {
  public func solve(a : Float, b : Float, c : Float) : Types.QuadraticResult {
    let discriminant = b * b - 4.0 * a * c;

    // Vertex
    let vx = -b / (2.0 * a);
    let vy = a * vx * vx + b * vx + c;
    let vertex : Common.Point = { x = vx; y = vy };

    // Parabola points: 20 points from vertex-5 to vertex+5
    let parabolaPoints : [Common.Point] = Array.tabulate<Common.Point>(21, func(i) {
      let xVal = vx - 5.0 + i.toFloat() * 0.5;
      let yVal = a * xVal * xVal + b * xVal + c;
      { x = xVal; y = yVal };
    });

    let (roots, steps) : ([Text], [Common.Step]) = if (a == 0.0) {
      // Degenerate — linear equation
      let sol = if (b == 0.0) { "All x" } else { formatFloat(-c / b) };
      ([sol], [
        { step = 1; description = "Equation is linear (a=0)"; latex = "bx + c = 0" },
        { step = 2; description = "Solve for x"; latex = "x = " # sol },
      ])
    } else if (discriminant > 0.0) {
      let sqrtD = Float.sqrt(discriminant);
      let r1 = (-b + sqrtD) / (2.0 * a);
      let r2 = (-b - sqrtD) / (2.0 * a);
      let r1t = formatFloat(r1);
      let r2t = formatFloat(r2);
      ([r1t, r2t], [
        { step = 1; description = "Write standard form ax\u{00B2}+bx+c=0"; latex = formatFloat(a) # "x^2 + " # formatFloat(b) # "x + " # formatFloat(c) # " = 0" },
        { step = 2; description = "Compute discriminant \u{0394}=b\u{00B2}-4ac"; latex = "\\Delta = " # formatFloat(b) # "^2 - 4(" # formatFloat(a) # ")(" # formatFloat(c) # ") = " # formatFloat(discriminant) },
        { step = 3; description = "\u{0394} > 0: two distinct real roots"; latex = "x = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}" },
        { step = 4; description = "Simplify roots"; latex = "x_1 = " # r1t # ", \\quad x_2 = " # r2t },
        { step = 5; description = "Solution"; latex = "x = " # r1t # " \\text{ or } x = " # r2t },
      ])
    } else if (discriminant == 0.0) {
      let r = formatFloat(-b / (2.0 * a));
      ([r], [
        { step = 1; description = "Write standard form ax\u{00B2}+bx+c=0"; latex = formatFloat(a) # "x^2 + " # formatFloat(b) # "x + " # formatFloat(c) # " = 0" },
        { step = 2; description = "Compute discriminant \u{0394}=b\u{00B2}-4ac"; latex = "\\Delta = " # formatFloat(discriminant) },
        { step = 3; description = "\u{0394} = 0: one repeated root"; latex = "x = \\frac{-b}{2a}" },
        { step = 4; description = "Simplify"; latex = "x = " # r },
        { step = 5; description = "Solution"; latex = "x = " # r # " (repeated)" },
      ])
    } else {
      // Complex roots
      let realPart = -b / (2.0 * a);
      let imagPart = Float.sqrt(-discriminant) / (2.0 * a);
      let rt = formatFloat(realPart);
      let it = formatFloat(Float.abs(imagPart));
      let r1 = rt # " + " # it # "i";
      let r2 = rt # " - " # it # "i";
      ([r1, r2], [
        { step = 1; description = "Write standard form ax\u{00B2}+bx+c=0"; latex = formatFloat(a) # "x^2 + " # formatFloat(b) # "x + " # formatFloat(c) # " = 0" },
        { step = 2; description = "Compute discriminant \u{0394}=b\u{00B2}-4ac"; latex = "\\Delta = " # formatFloat(discriminant) },
        { step = 3; description = "\u{0394} < 0: complex roots"; latex = "x = \\frac{-b \\pm i\\sqrt{|\\Delta|}}{2a}" },
        { step = 4; description = "Simplify roots"; latex = "x = " # rt # " \\pm " # it # "i" },
        { step = 5; description = "Solution (complex)"; latex = "x_1 = " # r1 # ", \\quad x_2 = " # r2 },
      ])
    };

    { steps; discriminant; roots; parabolaPoints; vertex };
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
