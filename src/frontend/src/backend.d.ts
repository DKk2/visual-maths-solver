import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface LeaderboardEntry {
    principal: Principal;
    displayName: string;
    solveCount: bigint;
}
export interface SolveRecord {
    result: string;
    topic: string;
    timestamp: bigint;
    equation: string;
}
export interface UserProfile {
    displayName: string;
    solveCount: bigint;
}
export interface backendInterface {
    getHistory(user: Principal): Promise<Array<SolveRecord>>;
    getLeaderboard(): Promise<Array<LeaderboardEntry>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    recordSolve(topic: string, equation: string, result: string): Promise<void>;
    setDisplayName(name: string): Promise<void>;
    solveAP(firstTerm: number, commonDiff: number, n: bigint): Promise<string>;
    solveAlgebra(equation: string, variable: string): Promise<string>;
    solveGP(firstTerm: number, commonRatio: number, n: bigint): Promise<string>;
    solveProbability(favorable: number, total: number, eventName: string): Promise<string>;
    solveQuadratic(a: number, b: number, c: number): Promise<string>;
    solveRelationsAndFunctions(points: string, funcExpr: string): Promise<string>;
    solveSetTheory(setA: string, setB: string, operation: string): Promise<string>;
    solveTrigonometry(func: string, angle: number, unit: string): Promise<string>;
}
