import Common "common";

module {
  public type AlgebraResult = {
    steps : [Common.Step];
    answer : Text;
    graphPoints : [Common.Point];
  };
};
