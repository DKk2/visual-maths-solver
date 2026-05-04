import FunctionsLib "../lib/functions";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveRelationsAndFunctions(points : Text, funcExpr : Text) : async Text {
    let r = FunctionsLib.solve(points, funcExpr);
    let stepsJson = fnStepsToJson(r.steps);
    let domainJson = "[" # r.domain.values().map(func(e : Text) : Text { "\"" # fnEscapeJson(e) # "\"" }).join(",") # "]";
    let rangeJson = "[" # r.range.values().map(func(e : Text) : Text { "\"" # fnEscapeJson(e) # "\"" }).join(",") # "]";
    let isFuncJson = if (r.isFunction) { "true" } else { "false" };
    let graphJson = fnPointsToJson(r.graphPoints);
    let pairsJson = "[" # r.mappingPairs.values().map(func(p : { input : Text; output : Text }) : Text { "{\"input\":\"" # fnEscapeJson(p.input) # "\",\"output\":\"" # fnEscapeJson(p.output) # "\"}" }).join(",") # "]";
    "{\"steps\":" # stepsJson # ",\"domain\":" # domainJson # ",\"range\":" # rangeJson # ",\"isFunction\":" # isFuncJson # ",\"graphPoints\":" # graphJson # ",\"mappingPairs\":" # pairsJson # ",\"funcExpr\":\"" # fnEscapeJson(funcExpr) # "\"}";
  };

  func fnStepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # fnEscapeJson(s.description) # "\",\"latex\":\"" # fnEscapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func fnPointsToJson(pts : [{ x : Float; y : Float }]) : Text {
    let items = pts.map(func(p) {
      "{\"x\":" # p.x.format(#fix (4 : Nat8)) # ",\"y\":" # p.y.format(#fix (4 : Nat8)) # "}";
    });
    "[" # items.values().join(",") # "]";
  };

  func fnEscapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"", "\\\"");
    s;
  };
};
