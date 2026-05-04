import Common "common";

module {
  public type ChartData = {
    favorable : Float;
    unfavorable : Float;
  };

  public type ProbabilityResult = {
    steps : [Common.Step];
    probability : Float;
    percentage : Float;
    chartData : ChartData;
  };
};
