import Common "common";

module {
  public type ProgressionResult = {
    steps : [Common.Step];
    nthTerm : Float;
    sum : Float;
    sequence : [Float];
  };
};
