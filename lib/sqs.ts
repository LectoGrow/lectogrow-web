import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

interface AnalysisJobMessage {
  lectureId: string;
  userId: string;
  audioFileKey: string;
  slideFileKey: string;
}

interface SendMessageResult {
  success: boolean;
  messageId: string;
}

const AWS_REGION = process.env.AWS_REGION;
const SQS_QUEUE_URL = process.env.SQS_QUEUE_URL;

if (!AWS_REGION) {
  throw new Error("AWS_REGION 환경변수가 설정되지 않았습니다");
}

if (!SQS_QUEUE_URL) {
  throw new Error("SQS_QUEUE_URL 환경변수가 설정되지 않았습니다");
}

const client = new SQSClient({
  region: AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  },
});

export const sqsClient = {
  sendMessage: async (
    message: AnalysisJobMessage
  ): Promise<SendMessageResult> => {
    const command = new SendMessageCommand({
      QueueUrl: SQS_QUEUE_URL,
      MessageBody: JSON.stringify(message),
      MessageAttributes: {
        lectureId: {
          DataType: "String",
          StringValue: message.lectureId,
        },
      },
    });

    const response = await client.send(command);
    return {
      success: true,
      messageId: response.MessageId ?? `sqs-${Date.now()}`,
    };
  },
};
