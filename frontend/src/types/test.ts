export type SelectedImage = {
    id: string;
    file: File;
    previewUrl: string;
};

export type TestInfo = {
    task_id: string;
    status: string;
}

export type RobustnessResult = {
    attack: string;
    details: string;
    pre_ber: number;
    post_ber: number;
    decoded_payload: string;
    success: boolean
}

export type TestResults = {
    state: string;
    status?: string;
    error?: string;
    result?: {
        expected_payload: string;
        robustness_score: number;
        robustness: RobustnessResult[]
    }
}

export interface TestResult {
    expected_payload: string,
    robustness_score: number,
    robustness: RobustnessResult[]
}

export interface TestResponseItem {
    id: string,
    effect_id: string,
    effect_name: string,
    user_id: string,
    results: TestResult,
    created_at: string
}

export interface TestResponseItemDetail extends TestResponseItem {
    username: string,
    email: string
}

export interface TestResultResponse {
    success: boolean,
    message: string,
    data: {
        test_results: TestResponseItem[]
    }
}

export interface TestResultDetailResponse {
    success: boolean,
    message: string,
    data: {
        test_result: TestResponseItemDetail
    }
}

export interface TestResultShortResponse {
    success: boolean,
    message: string,
    data: {
        test_result: Partial<TestResponseItem>
    }
}

export interface TestResultCreation {
    user_id: string,
    effect_id: string,
    results: TestResult
}

export interface MetricAverages {
    count: number;
    success_count: number; // stored as integer to avoid float drift
    success_rate: number; // success_count / count (0 to 1)
    avg_pre_ber: number;
    avg_post_ber: number
}

export interface AttackVariantAverage extends MetricAverages {
    attack: string;
    details: string;
}

export interface AttackGroupAverage extends MetricAverages {
    attack: string;
    variants?: Record<string, AttackVariantAverage>;
}
  
export interface AvgResults {
    total_tests: number;
    avg_robustness_score: number;
    attacks: Record<string, AttackGroupAverage>;
}