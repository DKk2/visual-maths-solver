import Map "mo:core/Map";
import List "mo:core/List";
import Types "../types/user";
import Time "mo:core/Time";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Int "mo:core/Int";

module {
  public type UserProfile = Types.UserProfile;
  public type SolveRecord = Types.SolveRecord;
  public type LeaderboardEntry = Types.LeaderboardEntry;

  /// Retrieve a user profile; returns null if not yet registered
  public func getProfile(
    profiles : Map.Map<Principal, UserProfile>,
    user : Principal,
  ) : ?UserProfile {
    profiles.get(user);
  };

  /// Upsert the display name for the given principal
  public func setDisplayName(
    profiles : Map.Map<Principal, UserProfile>,
    user : Principal,
    name : Text,
  ) {
    let current = switch (profiles.get(user)) {
      case (?p) p;
      case null { { displayName = ""; solveCount = 0 } };
    };
    profiles.add(user, { current with displayName = name });
  };

  /// Append a solve record for a user, keeping only the most recent 20
  public func recordSolve(
    profiles : Map.Map<Principal, UserProfile>,
    history : Map.Map<Principal, List.List<SolveRecord>>,
    user : Principal,
    topic : Text,
    equation : Text,
    result : Text,
  ) {
    // Build the new record
    let record : SolveRecord = {
      topic;
      equation;
      result;
      timestamp = Time.now();
    };
    // Update history ring-buffer (max 20, newest first)
    let existing : List.List<SolveRecord> = switch (history.get(user)) {
      case (?h) h;
      case null List.empty<SolveRecord>();
    };
    let updated = List.singleton<SolveRecord>(record);
    existing.forEachInRange(
      func(r) { updated.add(r) },
      0,
      Nat.min(existing.size(), 19),
    );
    history.add(user, updated);
    // Increment solve count
    let current = switch (profiles.get(user)) {
      case (?p) p;
      case null { { displayName = ""; solveCount = 0 } };
    };
    profiles.add(user, { current with solveCount = current.solveCount + 1 });
  };

  /// Retrieve the solve history for a user (most recent 20)
  public func getHistory(
    history : Map.Map<Principal, List.List<SolveRecord>>,
    user : Principal,
  ) : [SolveRecord] {
    switch (history.get(user)) {
      case (?h) h.toArray();
      case null [];
    };
  };

  /// Return top 5 users by solve count descending
  public func getLeaderboard(
    profiles : Map.Map<Principal, UserProfile>,
  ) : [LeaderboardEntry] {
    let entries = profiles.entries();
    let all = entries.toArray();
    let sorted = all.sort(func(a, b) = Int.compare(b.1.solveCount.toInt(), a.1.solveCount.toInt()));
    let top5 = sorted.sliceToArray(0, Nat.min(5, sorted.size()));
    top5.map<(Principal, UserProfile), LeaderboardEntry>(func((p, profile)) {
      { principal = p; displayName = profile.displayName; solveCount = profile.solveCount }
    });
  };
};
