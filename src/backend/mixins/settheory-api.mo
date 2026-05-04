import SetLib "../lib/settheory";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveSetTheory(setA : Text, setB : Text, operation : Text) : async Text {
    let r = SetLib.solve(setA, setB, operation);
    let stepsJson = setStepsToJson(r.steps);
    let resultJson = setResultToJson(r.result);
    let vennJson = "{\"onlyA\":" # setResultToJson(r.vennData.onlyA) # ",\"onlyB\":" # setResultToJson(r.vennData.onlyB) # ",\"intersection\":" # setResultToJson(r.vennData.intersection) # "}";
    "{\"steps\":" # stepsJson # ",\"result\":" # resultJson # ",\"vennData\":" # vennJson # "}";
  };

  func setResultToJson(arr : [Text]) : Text {
    "[" # arr.values().map(func(e : Text) : Text { "\"" # setEscapeJson(e) # "\"" }).join(",") # "]";
  };

  func setStepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # setEscapeJson(s.description) # "\",\"latex\":\"" # setEscapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func setEscapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"", "\\\"");
    s;
  };
};
