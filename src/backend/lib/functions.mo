import Types "../types/functions";
import Common "../types/common";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Set "mo:core/Set";
import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Int "mo:core/Int";
import Char "mo:core/Char";
import Buffer "mo:core/List";

module {
  public func solve(points : Text, funcExpr : Text) : Types.FunctionsResult {
    let pairs = parsePoints(points);

    let domainSet = Set.empty<Text>();
    let rangeSet = Set.empty<Text>();
    let xToY = Map.empty<Text, Text>();
    var isFunc = true;

    for (pair in pairs.values()) {
      domainSet.add(pair.input);
      rangeSet.add(pair.output);
      switch (xToY.get(pair.input)) {
        case (?existing) {
          if (existing != pair.output) { isFunc := false };
        };
        case null { xToY.add(pair.input, pair.output) };
      };
    };

    let domain = domainSet.toArray();
    let range = rangeSet.toArray();
    let mappingPairs = pairs;

    let graphPoints : [Common.Point] = if (funcExpr.size() > 0) {
      Array.tabulate<Common.Point>(11, func(i) {
        let xVal = i.toFloat() - 5.0;
        let yVal = evalFuncExpr(funcExpr, xVal);
        { x = xVal; y = yVal };
      });
    } else { [] };

    let pairsText = mappingPairs.values().map(func(p : Types.MappingPair) : Text {
      "(" # p.input # ", " # p.output # ")";
    }).join(", ");
    let domainText = "{" # domain.values().join(", ") # "}";
    let rangeText = "{" # range.values().join(", ") # "}";
    let conclusion = if (isFunc) { "The relation IS a function" } else { "The relation is NOT a function (fails vertical line test)" };

    let steps : [Common.Step] = [
      { step = 1; description = "List all ordered pairs"; latex = "\\{" # pairsText # "\\}" },
      { step = 2; description = "Extract domain (all x-values)"; latex = "\\text{Domain} = " # domainText },
      { step = 3; description = "Extract range (all y-values)"; latex = "\\text{Range} = " # rangeText },
      { step = 4; description = "Check vertical line test"; latex = if (isFunc) { "\\text{Each } x \\text{ maps to exactly one } y" } else { "\\text{Some } x \\text{ maps to multiple } y \\text{ values}" } },
      { step = 5; description = conclusion; latex = if (isFunc) { "f: \\text{Domain} \\to \\text{Range} \\text{ is a function}" } else { "\\text{Not a function}" } },
    ];

    { steps; domain; range; isFunction = isFunc; graphPoints; mappingPairs };
  };

  func parsePoints(s : Text) : [Types.MappingPair] {
    let cleaned = s.trim(#char ' ');
    let buf = Buffer.empty<Types.MappingPair>();
    var remaining = cleaned;

    label parseLoop loop {
      let lp = findChar(remaining, '(');
      if (lp < 0) { break parseLoop };
      let startIdx = lp.toNat() + 1;
      let rArr : [Char] = remaining.toIter().toArray();
      let rLen = rArr.size();
      if (startIdx >= rLen) { break parseLoop };

      var endIdx = startIdx;
      label findClose loop {
        if (endIdx >= rLen) { break findClose };
        if (rArr[endIdx] == ')') { break findClose };
        endIdx += 1;
      };

      let contentLen = if (endIdx > startIdx) { endIdx - startIdx } else { 0 };
      let contentChars = Array.tabulate(contentLen, func(i) { rArr[startIdx + i] });
      let content = Text.fromArray(contentChars);

      let csvArr : [Text] = content.split(#char ',').toArray();
      if (csvArr.size() >= 2) {
        let inp = csvArr[0].trim(#char ' ');
        let out = csvArr[1].trim(#char ' ');
        buf.add({ input = inp; output = out });
      };

      if (endIdx + 1 >= rLen) { break parseLoop };
      let nextChars = Array.tabulate(rLen - endIdx - 1, func(i) { rArr[endIdx + 1 + i] });
      remaining := Text.fromArray(nextChars);
    };

    buf.toArray();
  };

  func findChar(s : Text, c : Char) : Int {
    let arr : [Char] = s.toIter().toArray();
    var i = 0;
    label search loop {
      if (i >= arr.size()) { break search };
      if (arr[i] == c) { return Int.fromNat(i) };
      i += 1;
    };
    -1;
  };

  func parseFloat(t : Text) : Float {
    var negative = false;
    var s = t;
    if (s.startsWith(#text "-")) {
      negative := true;
      s := switch (s.stripStart(#text "-")) { case (?r) r; case null s };
    } else if (s.startsWith(#text "+")) {
      s := switch (s.stripStart(#text "+")) { case (?r) r; case null s };
    };
    let partsArr : [Text] = s.split(#char '.').toArray();
    let intPart : Float = switch (parseDigits(partsArr[0])) { case (?v) v; case null 0.0 };
    let fracPart : Float = if (partsArr.size() > 1) {
      switch (parseDigits(partsArr[1])) {
        case (?v) { v / Float.pow(10.0, partsArr[1].size().toFloat()) };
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

  func evalFuncExpr(expr : Text, xVal : Float) : Float {
    let e = expr.trim(#char ' ');
    let xPos = findChar(e, 'x');
    if (xPos < 0) {
      return parseFloat(e);
    };
    let eArr : [Char] = e.toIter().toArray();
    let eLen = eArr.size();
    let xIdx = xPos.toNat();

    let beforeChars = Array.tabulate(xIdx, func(i) { eArr[i] });
    let beforeText = Text.fromArray(beforeChars).trim(#char ' ');
    let coeff : Float = if (beforeText == "" or beforeText == "+") { 1.0 }
      else if (beforeText == "-") { -1.0 }
      else { parseFloat(beforeText) };

    var power : Float = 1.0;
    var afterIdx = xIdx + 1;
    if (afterIdx < eLen and eArr[afterIdx] == '^') {
      afterIdx += 1;
      var powEnd = afterIdx;
      label powLoop loop {
        if (powEnd >= eLen) { break powLoop };
        let ch = eArr[powEnd];
        if (ch == '+' or ch == '-') { break powLoop };
        powEnd += 1;
      };
      let powChars = Array.tabulate(powEnd - afterIdx, func(i) { eArr[afterIdx + i] });
      let powText = Text.fromArray(powChars).trim(#char ' ');
      power := parseFloat(powText);
      afterIdx := powEnd;
    };

    let constChars = Array.tabulate(if (afterIdx < eLen) { eLen - afterIdx } else { 0 }, func(i) { eArr[afterIdx + i] });
    let constText = Text.fromArray(constChars).trim(#char ' ');
    let constant : Float = if (constText == "") { 0.0 } else { parseFloat(constText) };

    coeff * Float.pow(xVal, power) + constant;
  };
};
