import ProgressionsLib "../lib/progressions";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";

mixin () {
  public func solveAP(firstTerm : Float, commonDiff : Float, n : Nat) : async Text {
    let r = ProgressionsLib.solveAP(firstTerm, commonDiff, n);
    let stepsJson = progStepsToJson(r.steps);
    let seqJson = "[" # r.sequence.values().map(func(f : Float) : Text { f.format(#fix (4 : Nat8)) }).join(",") # "]";
    "{\"steps\":" # stepsJson # ",\"nthTerm\":" # r.nthTerm.format(#fix (6 : Nat8)) # ",\"sum\":" # r.sum.format(#fix (6 : Nat8)) # ",\"sequence\":" # seqJson # ",\"n\":" # n.toText() # ",\"firstTerm\":" # firstTerm.format(#fix (6 : Nat8)) # ",\"commonDiffOrRatio\":" # commonDiff.format(#fix (6 : Nat8)) # "}";
  };

  public func solveGP(firstTerm : Float, commonRatio : Float, n : Nat) : async Text {
    let r = ProgressionsLib.solveGP(firstTerm, commonRatio, n);
    let stepsJson = progStepsToJson(r.steps);
    let seqJson = "[" # r.sequence.values().map(func(f : Float) : Text { f.format(#fix (4 : Nat8)) }).join(",") # "]";
    "{\"steps\":" # stepsJson # ",\"nthTerm\":" # r.nthTerm.format(#fix (6 : Nat8)) # ",\"sum\":" # r.sum.format(#fix (6 : Nat8)) # ",\"sequence\":" # seqJson # ",\"n\":" # n.toText() # ",\"firstTerm\":" # firstTerm.format(#fix (6 : Nat8)) # ",\"commonDiffOrRatio\":" # commonRatio.format(#fix (6 : Nat8)) # "}";
  };

  func progStepsToJson(steps : [{ step : Nat; description : Text; latex : Text }]) : Text {
    let items = steps.map(func(s) {
      "{\"step\":" # s.step.toText() # ",\"description\":\"" # progEscapeJson(s.description) # "\",\"latex\":\"" # progEscapeJson(s.latex) # "\"}";
    });
    "[" # items.values().join(",") # "]";
  };

  func progEscapeJson(t : Text) : Text {
    var s = t;
    s := s.replace(#char '\\', "\\\\");
    s := s.replace(#text "\"", "\\\"");
    s;
  };
};
