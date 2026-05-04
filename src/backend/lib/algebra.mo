import Types "../types/algebra";
import Common "../types/common";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Int "mo:core/Int";
import Char "mo:core/Char";

module {
  public func solve(equation : Text, variable : Text) : Types.AlgebraResult {
    let graphPoints : [Common.Point] = Array.tabulate<Common.Point>(21, func(i) {
      let xVal : Float = i.toFloat() - 10.0;
      let yVal : Float = evalLinear(equation, variable, xVal);
      { x = xVal; y = yVal };
    });

    let (a, b, c) = parseLinear(equation, variable);

    let (answer, steps) = if (a == 0.0) {
      if (b == c) {
        ("All real numbers", [
          { step = 1; description = "Identify equation"; latex = equation },
          { step = 2; description = "Rearrange to standard form"; latex = "0 = 0" },
          { step = 3; description = "Equation is always true"; latex = variable # " \\in \\mathbb{R}" },
          { step = 4; description = "Solution"; latex = "All real numbers" }
        ])
      } else {
        ("No solution", [
          { step = 1; description = "Identify equation"; latex = equation },
          { step = 2; description = "Rearrange to standard form"; latex = "0 \\neq 0" },
          { step = 3; description = "Contradiction, no solution exists"; latex = "\\emptyset" },
          { step = 4; description = "Solution"; latex = "No solution" }
        ])
      };
    } else {
      let xSol = (c - b) / a;
      let xText = formatFloat(xSol);
      let cMinusB = c - b;
      let cMinusBText = formatFloat(cMinusB);

      // Step 2: describe moving the constant term
      // For ax + b = c: if b > 0 subtract b; if b < 0 add |b|; if b = 0 no move needed
      let (moveDesc, moveLhs, moveRhs) : (Text, Text, Text) = if (b == 0.0) {
        ("Equation already in " # formatFloat(a) # variable # " = " # formatFloat(c) # " form",
         formatFloat(a) # variable,
         formatFloat(c))
      } else if (b > 0.0) {
        ("Subtract " # formatFloat(b) # " from both sides",
         formatFloat(a) # variable,
         formatFloat(c) # " - " # formatFloat(b))
      } else {
        // b < 0, so we add |b|
        ("Add " # formatFloat(-b) # " to both sides",
         formatFloat(a) # variable,
         formatFloat(c) # " + " # formatFloat(-b))
      };

      // Step 3: simplified result ax = (c-b)
      let step3Latex = formatFloat(a) # variable # " = " # cMinusBText;

      // Step 4: divide both sides
      let divDesc = "Divide both sides by " # formatFloat(a);
      let step4Latex = variable # " = \\frac{" # cMinusBText # "}{" # formatFloat(a) # "}";

      let steps = if (b == 0.0) {
        [
          { step = 1; description = "Identify equation"; latex = equation },
          { step = 2; description = moveDesc; latex = moveLhs # " = " # moveRhs },
          { step = 3; description = divDesc; latex = step4Latex },
          { step = 4; description = "Solution"; latex = variable # " = " # xText }
        ]
      } else {
        [
          { step = 1; description = "Identify equation"; latex = equation },
          { step = 2; description = moveDesc; latex = moveLhs # " = " # moveRhs },
          { step = 3; description = "Simplify right-hand side"; latex = step3Latex },
          { step = 4; description = divDesc; latex = step4Latex },
          { step = 5; description = "Solution"; latex = variable # " = " # xText }
        ]
      };

      (variable # " = " # xText, steps)
    };

    { steps; answer; graphPoints };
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

  func evalLinear(equation : Text, variable : Text, xVal : Float) : Float {
    let (a, b, c) = parseLinear(equation, variable);
    a * xVal + b - c;
  };

  // Simple float parser: handles optional sign, digits, optional decimal
  func parseFloat(t : Text) : Float {
    var negative = false;
    var s = t;
    if (s.startsWith(#text "-")) {
      negative := true;
      s := switch (s.stripStart(#text "-")) { case (?r) r; case null s };
    } else if (s.startsWith(#text "+")) {
      s := switch (s.stripStart(#text "+")) { case (?r) r; case null s };
    };
    // split on '.'
    let parts = s.split(#char '.');
    let partsArr = parts.toArray();
    let intPart : Float = switch (parseDigits(partsArr[0])) { case (?v) v; case null 0.0 };
    let fracPart : Float = if (partsArr.size() > 1) {
      switch (parseDigits(partsArr[1])) {
        case (?v) {
          let denom = Float.pow(10.0, partsArr[1].size().toFloat());
          v / denom;
        };
        case null 0.0;
      };
    } else { 0.0 };
    let result = intPart + fracPart;
    if (negative) { -result } else { result };
  };

  func parseDigits(t : Text) : ?Float {
    if (t.size() == 0) { return ?0.0 };
    var acc : Float = 0.0;
    for (c in t.toIter()) {
      if (c >= '0' and c <= '9') {
        acc := acc * 10.0 + c.toNat32().toNat().toFloat() - 48.0;
      } else {
        return null;
      };
    };
    ?acc;
  };

  func parseLinear(equation : Text, variable : Text) : (Float, Float, Float) {
    let partsArr = equation.split(#char '=').toArray();
    if (partsArr.size() < 2) { return (0.0, 0.0, 0.0) };

    let lhs = trimWS(partsArr[0]);
    let rhs = trimWS(partsArr[1]);
    let rhsVal = parseFloat(rhs);

    let varPos = findVar(lhs, variable);
    if (varPos < 0) {
      return (0.0, parseFloat(lhs), rhsVal);
    };

    let vp = varPos.toNat();
    let vLen = variable.size();
    let sArr : [Char] = lhs.toIter().toArray();
    let beforeChars = Array.tabulate(vp, func(i) { sArr[i] });
    let beforeText = trimWS(Text.fromArray(beforeChars));

    let afterStart = vp + vLen;
    let sLen = sArr.size();
    let afterLen = if (afterStart < sLen) { sLen - afterStart } else { 0 };
    let afterChars = Array.tabulate(afterLen, func(i) { sArr[afterStart + i] });
    let afterText = trimWS(Text.fromArray(afterChars));

    let a : Float = if (beforeText == "" or beforeText == "+") { 1.0 }
      else if (beforeText == "-") { -1.0 }
      else { parseFloat(beforeText) };

    let b : Float = if (afterText == "") { 0.0 }
      else { parseFloat(afterText) };

    (a, b, rhsVal);
  };

  func findVar(s : Text, variable : Text) : Int {
    let sArr : [Char] = s.toIter().toArray();
    let vArr : [Char] = variable.toIter().toArray();
    let sLen = sArr.size();
    let vLen = vArr.size();
    if (vLen == 0 or sLen < vLen) { return -1 };
    var i = 0;
    label searchLoop loop {
      if (i + vLen > sLen) { break searchLoop };
      var matched = true;
      var j = 0;
      label checkLoop loop {
        if (j >= vLen) { break checkLoop };
        if (sArr[i + j] != vArr[j]) { matched := false; break checkLoop };
        j += 1;
      };
      if (matched) { return Int.fromNat(i) };
      i += 1;
    };
    -1;
  };

  func trimWS(t : Text) : Text {
    t.trim(#predicate(func(c : Char) { c == ' ' or c == '\t' }));
  };
};
