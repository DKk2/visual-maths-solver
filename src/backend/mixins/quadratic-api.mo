import QuadraticLib "../lib/quadratic";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveQuadratic(a : Float, b : Float, c : Float) : async Text {
    let r = QuadraticLib.solve(a, b, c);
    let stepsJson = mixinStepsToJson(r.steps);
    let parabolaJson = mixinPointsToJson(r.parabolaPoints);
    let vertexJson = "{\"x\":" # r.vertex.x.format(#fix (4 : Nat8)) # ",\"y\":" # r.vertex.y.format(#fix (4 : Nat8)) # "}";
    let rootsJson = "[" # r.roots.values().map(func(rt : Text) : Text { "\"" # mixinEscapeJson(rt) # "\"" }).join(",") # "]";
    "{\"steps\":" # stepsJson # ",\"discriminant\":" # r.discriminant.format(#fix (6 : Nat8)) # ",\"roots\":" # rootsJson # ",\"vertex\":" # vertexJson # ",\"parabolaPoints\":" # parabolaJson # "}";
  };

  func mixinStepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # mixinEscapeJson(s.description) # "\",\"latex\":\"" # mixinEscapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func mixinPointsToJson(pts : [{ x : Float; y : Float }]) : Text {
    let items = pts.map(func(p) {
      "{\"x\":" # p.x.format(#fix (4 : Nat8)) # ",\"y\":" # p.y.format(#fix (4 : Nat8)) # "}";
    });
    "[" # items.values().join(",") # "]";
  };

  func mixinEscapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"", "\\\"");
    s;
  };
};
