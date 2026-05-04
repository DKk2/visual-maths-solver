
module {
  // A single step in a solution explanation
  public type Step = {
    step : Nat;
    description : Text;
    latex : Text;
  };

  // A 2D coordinate point for graph data
  public type Point = {
    x : Float;
    y : Float;
  };
};
