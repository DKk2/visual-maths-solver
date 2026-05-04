import Common "common";

module {
  public type VennData = {
    onlyA : [Text];
    onlyB : [Text];
    intersection : [Text];
  };

  public type SetResult = {
    steps : [Common.Step];
    result : [Text];
    vennData : VennData;
  };
};
