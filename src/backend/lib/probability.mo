import Types "../types/probability";
import Common "../types/common";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";

module {
  public func solve(favorable : Float, total : Float, eventName : Text) : Types.ProbabilityResult {
    if (total <= 0.0) {
      Runtime.trap("Total outcomes must be greater than 0");
    };
    if (favorable < 0.0 or favorable > total) {
      Runtime.trap("Favorable outcomes must be between 0 and total");
    };

    let probability = favorable / total;
    let percentage = probability * 100.0;
    let unfavorable = total - favorable;

    let chartData : Types.ChartData = { favorable; unfavorable };

    let favText = formatFloat(favorable);
    let totText = formatFloat(total);
    let probText = formatFloat(probability);
    let pctText = formatFloat(percentage);
    let unfavText = formatFloat(unfavorable);
    let eventLabel = if (eventName.size() > 0) { eventName } else { "E" };

    let steps : [Common.Step] = [
      { step = 1; description = "Identify favorable outcomes n(E)"; latex = "n(" # eventLabel # ") = " # favText },
      { step = 2; description = "Identify total outcomes n(S)"; latex = "n(S) = " # totText },
      { step = 3; description = "Apply P(E) = n(E) / n(S)"; latex = "P(" # eventLabel # ") = \\frac{n(" # eventLabel # ")}{n(S)} = \\frac{" # favText # "}{" # totText # "}" },
      { step = 4; description = "Calculate"; latex = "P(" # eventLabel # ") = " # probText },
      { step = 5; description = "Express as percentage"; latex = "P(" # eventLabel # ") = " # pctText # "\\%" },
    ];

    { steps; probability; percentage; chartData };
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
