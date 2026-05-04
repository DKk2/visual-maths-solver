import Types "../types/progressions";
import Common "../types/common";
import Array "mo:core/Array";
import Float "mo:core/Float";
import Nat "mo:core/Nat";
import Text "mo:core/Text";

module {
  public func solveAP(firstTerm : Float, commonDiff : Float, n : Nat) : Types.ProgressionResult {
    let nf = n.toFloat();
    let nthTerm = firstTerm + (nf - 1.0) * commonDiff;
    let sum = nf / 2.0 * (2.0 * firstTerm + (nf - 1.0) * commonDiff);

    let sequence : [Float] = Array.tabulate<Float>(n, func(i) {
      firstTerm + i.toFloat() * commonDiff;
    });

    let at = formatFloat(firstTerm);
    let dt = formatFloat(commonDiff);
    let nt = n.toText();
    let nthT = formatFloat(nthTerm);
    let sumT = formatFloat(sum);

    let steps : [Common.Step] = [
      { step = 1; description = "Identify a (first term) and d (common difference)"; latex = "a = " # at # ", d = " # dt },
      { step = 2; description = "Apply T_n = a + (n-1)d"; latex = "T_{" # nt # "} = " # at # " + (" # nt # " - 1) \\times " # dt },
      { step = 3; description = "Calculate step by step"; latex = "T_{" # nt # "} = " # at # " + " # formatFloat((nf - 1.0) * commonDiff) # " = " # nthT },
      { step = 4; description = "Sum formula S_n = n/2(2a + (n-1)d)"; latex = "S_{" # nt # "} = \\frac{" # nt # "}{2}(2 \\times " # at # " + (" # nt # " - 1) \\times " # dt # ")" },
      { step = 5; description = "Result"; latex = "T_{" # nt # "} = " # nthT # ", \\quad S_{" # nt # "} = " # sumT },
    ];

    { steps; nthTerm; sum; sequence };
  };

  public func solveGP(firstTerm : Float, commonRatio : Float, n : Nat) : Types.ProgressionResult {
    let nf = n.toFloat();
    let nthTerm = firstTerm * Float.pow(commonRatio, nf - 1.0);
    let sum : Float = if (Float.abs(commonRatio - 1.0) < 0.0001) {
      nf * firstTerm;
    } else {
      firstTerm * (1.0 - Float.pow(commonRatio, nf)) / (1.0 - commonRatio);
    };

    let sequence : [Float] = Array.tabulate<Float>(n, func(i) {
      firstTerm * Float.pow(commonRatio, i.toFloat());
    });

    let at = formatFloat(firstTerm);
    let rt = formatFloat(commonRatio);
    let nt = n.toText();
    let nthT = formatFloat(nthTerm);
    let sumT = formatFloat(sum);

    let steps : [Common.Step] = [
      { step = 1; description = "Identify a (first term) and r (common ratio)"; latex = "a = " # at # ", r = " # rt },
      { step = 2; description = "Apply T_n = a * r^(n-1)"; latex = "T_{" # nt # "} = " # at # " \\times " # rt # "^{" # nt # " - 1}" },
      { step = 3; description = "Calculate step by step"; latex = "T_{" # nt # "} = " # at # " \\times " # formatFloat(Float.pow(commonRatio, nf - 1.0)) # " = " # nthT },
      { step = 4; description = "Sum formula S_n = a(1-r^n)/(1-r)"; latex = if (Float.abs(commonRatio - 1.0) < 0.0001) { "S_{" # nt # "} = " # nt # " \\times " # at } else { "S_{" # nt # "} = \\frac{" # at # "(1 - " # rt # "^{" # nt # "})}{1 - " # rt # "}" } },
      { step = 5; description = "Result"; latex = "T_{" # nt # "} = " # nthT # ", \\quad S_{" # nt # "} = " # sumT },
    ];

    { steps; nthTerm; sum; sequence };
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
