import Types "../types/settheory";
import Common "../types/common";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Set "mo:core/Set";
import Iter "mo:core/Iter";

module {
  public func solve(setA : Text, setB : Text, operation : Text) : Types.SetResult {
    let aElems = parseSet(setA);
    let bElems = parseSet(setB);

    // Build sets for fast lookup
    let aSet = Set.fromArray(aElems);
    let bSet = Set.fromArray(bElems);

    // Compute venn regions
    let intersection = aElems.filter(func(e) { bSet.contains(e) });
    let onlyA = aElems.filter(func(e) { not bSet.contains(e) });
    let onlyB = bElems.filter(func(e) { not aSet.contains(e) });

    let vennData : Types.VennData = {
      onlyA;
      onlyB;
      intersection;
    };

    // Compute result based on operation
    let (result, opDesc, opLatex) : ([Text], Text, Text) = switch (operation) {
      case "union" {
        // A \u{222A} B = onlyA + intersection + onlyB
        let u = onlyA.concat(intersection).concat(onlyB);
        (u, "Union A \u{222A} B: all elements in A or B", "A \\cup B")
      };
      case "intersection" {
        (intersection, "Intersection A \u{2229} B: elements in both A and B", "A \\cap B")
      };
      case "difference" {
        (onlyA, "Difference A setminus B: elements in A but not in B", "A \\setminus B")
      };
      case "difference_ba" {
        (onlyB, "Difference B setminus A: elements in B but not in A", "B \\setminus A")
      };
      case "complement" {
        ([], "Complement: universal set not defined for this context", "A^c")
      };
      case _ {
        let u = onlyA.concat(intersection).concat(onlyB);
        (u, "Union A \u{222A} B", "A \\cup B")
      };
    };

    let aText = "{" # aElems.values().join(", ") # "}";
    let bText = "{" # bElems.values().join(", ") # "}";
    let resultText = "{" # result.values().join(", ") # "}";

    let steps : [Common.Step] = [
      { step = 1; description = "Define Set A"; latex = "A = " # aText },
      { step = 2; description = "Define Set B"; latex = "B = " # bText },
      { step = 3; description = opDesc; latex = opLatex },
      { step = 4; description = "Compute result"; latex = opLatex # " = " # resultText },
      { step = 5; description = "Result set"; latex = "Result = " # resultText },
    ];

    { steps; result; vennData };
  };

  // Parse comma-separated set string into array of trimmed Text elements
  func parseSet(s : Text) : [Text] {
    if (s.size() == 0) { return [] };
    // Strip surrounding braces if present
    var cleaned = s.trim(#char ' ');
    if (cleaned.startsWith(#text "{")) {
      cleaned := switch (cleaned.stripStart(#text "{")) { case (?r) r; case null cleaned };
    };
    if (cleaned.endsWith(#text "}")) {
      cleaned := switch (cleaned.stripEnd(#text "}")) { case (?r) r; case null cleaned };
    };
    let parts = cleaned.split(#char ',');
    let trimmed = parts.map(func(t) {
      t.trim(#char ' ');
    });
    trimmed.toArray().filter(func(e) { e.size() > 0 });
  };
};
