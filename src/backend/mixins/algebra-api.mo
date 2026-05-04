import AlgebraLib "../lib/algebra";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveAlgebra(equation : Text, variable : Text) : async Text {
    let r = AlgebraLib.solve(equation, variable);
    let stepsJson = stepsToJson(r.steps);
    let pointsJson = pointsToJson(r.graphPoints);
    "{\"steps\":" # stepsJson # ",\"answer\":\"" # escapeJson(r.answer) # "\",\"equation\":\"" # escapeJson(equation) # "\",\"variable\":\"" # escapeJson(variable) # "\",\"graphPoints\":" # pointsJson # "}";
  };

  func stepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # escapeJson(s.description) # "\",\"latex\":\"" # escapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func pointsToJson(pts : [{ x : Float; y : Float }]) : Text {
    let items = pts.map(func(p) {
      "{\"x\":" # p.x.format(#fix (4 : Nat8)) # ",\"y\":" # p.y.format(#fix (4 : Nat8)) # "}";
    });
    "[" # items.values().join(",") # "]";
  };

  func escapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"" , "\\\"");
    s;
  };
};
