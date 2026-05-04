import Common "common";

module {
  public type UnitCirclePoint = {
    x : Float;
    y : Float;
  };

  public type TrigResult = {
    steps : [Common.Step];
    value : Float;
    unitCirclePoint : UnitCirclePoint;
    waveGraphPoints : [Common.Point];
  };
};
