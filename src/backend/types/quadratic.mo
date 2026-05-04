import Common "common";

module {
  public type QuadraticResult = {
    steps : [Common.Step];
    discriminant : Float;
    roots : [Text];
    parabolaPoints : [Common.Point];
    vertex : Common.Point;
  };
};
