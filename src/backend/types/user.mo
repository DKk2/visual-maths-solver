module {
  // A user's profile
  public type UserProfile = {
    displayName : Text;
    solveCount : Nat;
  };

  // A single solve record stored in history
  public type SolveRecord = {
    topic : Text;
    equation : Text;
    result : Text;
    timestamp : Int;
  };

  // An entry in the leaderboard
  public type LeaderboardEntry = {
    principal : Principal;
    displayName : Text;
    solveCount : Nat;
  };
};
