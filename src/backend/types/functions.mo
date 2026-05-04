import Common "common";

module {
  public type MappingPair = {
    input : Text;
    output : Text;
  };

  public type FunctionsResult = {
    steps : [Common.Step];
    domain : [Text];
    range : [Text];
    isFunction : Bool;
    graphPoints : [Common.Point];
    mappingPairs : [MappingPair];
  };
};
