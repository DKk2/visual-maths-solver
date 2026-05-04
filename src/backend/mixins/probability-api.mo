import ProbLib "../lib/probability";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveProbability(favorable : Float, total : Float, eventName : Text) : async Text {
    let r = ProbLib.solve(favorable, total, eventName);
    let stepsJson = probStepsToJson(r.steps);
    let chartJson = "{\"favorable\":" # r.chartData.favorable.format(#fix (4 : Nat8)) # ",\"unfavorable\":" # r.chartData.unfavorable.format(#fix (4 : Nat8)) # "}";
    "{\"steps\":" # stepsJson # ",\"probability\":" # r.probability.format(#fix (6 : Nat8)) # ",\"percentage\":" # r.percentage.format(#fix (4 : Nat8)) # ",\"eventName\":\"" # probEscapeJson(eventName) # "\",\"favorable\":" # favorable.format(#fix (4 : Nat8)) # ",\"total\":" # total.format(#fix (4 : Nat8)) # ",\"chartData\":" # chartJson # "}";
  };

  func probStepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # probEscapeJson(s.description) # "\",\"latex\":\"" # probEscapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func probEscapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"", "\\\"");
    s;
  };
};
