import Map "mo:core/Map";
import List "mo:core/List";
import UserLib "../lib/user";
import Types "../types/user";

mixin (
  profiles : Map.Map<Principal, Types.UserProfile>,
  history : Map.Map<Principal, List.List<Types.SolveRecord>>,
) {
  /// Get the profile for any principal
  public shared query func getUserProfile(user : Principal) : async ?Types.UserProfile {
    UserLib.getProfile(profiles, user);
  };

  /// Set display name for the authenticated caller
  public shared ({ caller }) func setDisplayName(name : Text) : async () {
    UserLib.setDisplayName(profiles, caller, name);
  };

  /// Record a solve for the authenticated caller
  public shared ({ caller }) func recordSolve(
    topic : Text,
    equation : Text,
    result : Text,
  ) : async () {
    UserLib.recordSolve(profiles, history, caller, topic, equation, result);
  };

  /// Get solve history for any principal (most recent 20)
  public shared query func getHistory(user : Principal) : async [Types.SolveRecord] {
    UserLib.getHistory(history, user);
  };

  /// Get top 5 users by solve count
  public shared query func getLeaderboard() : async [Types.LeaderboardEntry] {
    UserLib.getLeaderboard(profiles);
  };
};
