import AlgebraMixin "mixins/algebra-api";
import QuadraticMixin "mixins/quadratic-api";
import TrigonometryMixin "mixins/trigonometry-api";
import ProgressionsMixin "mixins/progressions-api";
import SetTheoryMixin "mixins/settheory-api";
import ProbabilityMixin "mixins/probability-api";
import FunctionsMixin "mixins/functions-api";
import UserMixin "mixins/user-api";
import Map "mo:core/Map";
import List "mo:core/List";
import UserTypes "types/user";

actor {
  let userProfiles = Map.empty<Principal, UserTypes.UserProfile>();
  let userHistory = Map.empty<Principal, List.List<UserTypes.SolveRecord>>();

  include AlgebraMixin();
  include QuadraticMixin();
  include TrigonometryMixin();
  include ProgressionsMixin();
  include SetTheoryMixin();
  include ProbabilityMixin();
  include FunctionsMixin();
  include UserMixin(userProfiles, userHistory);
};

