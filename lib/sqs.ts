// TODO: 실제 AWS SQS 연동 시 @aws-sdk/client-sqs로 교체
// import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

interface AnalysisJobMessage {
  lectureId: string;
  audioFileUrl: string;
  slideFileUrl: string;
}

interface SendMessageResult {
  success: boolean;
  messageId: string;
}

export const sqsClient = {
  sendMessage: async (
    message: AnalysisJobMessage
  ): Promise<SendMessageResult> => {
    // TODO: 실제 AWS SQS 연동 시 교체
    console.log("[SQS Stub] 분석 작업 메시지 전송:", message);
    return {
      success: true,
      messageId: `stub-msg-${Date.now()}`,
    };
  },
};

