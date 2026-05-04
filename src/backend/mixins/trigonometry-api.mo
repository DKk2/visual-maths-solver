import TrigLib "../lib/trigonometry";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveTrigonometry(func_ : Text, angle : Float, unit : Text) : async Text {
    let r = TrigLib.solve(func_, angle, unit);
    let stepsJson = trigStepsToJson(r.steps);
    let waveJson = trigPointsToJson(r.waveGraphPoints);
    let circleJson = "{\"x\":" # r.unitCirclePoint.x.format(#fix (6 : Nat8)) # ",\"y\":" # r.unitCirclePoint.y.format(#fix (6 : Nat8)) # "}";
    "{\"steps\":" # stepsJson # ",\"value\":" # r.value.format(#fix (6 : Nat8)) # ",\"func_\":\"" # trigEscapeJson(func_) # "\",\"angle\":" # angle.format(#fix (6 : Nat8)) # ",\"unit\":\"" # trigEscapeJson(unit) # "\",\"unitCirclePoint\":" # circleJson # ",\"waveGraphPoints\":" # waveJson # "}";
  };

  func trigStepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # trigEscapeJson(s.description) # "\",\"latex\":\"" # trigEscapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func trigPointsToJson(pts : [{ x : Float; y : Float }]) : Text {
    let items = pts.map(func(p) {
      "{\"x\":" # p.x.format(#fix (4 : Nat8)) # ",\"y\":" # p.y.format(#fix (4 : Nat8)) # "}";
    });
    "[" # items.values().join(",") # "]";
  };

  func trigEscapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"", "\\\"");
    s;
  };
};
