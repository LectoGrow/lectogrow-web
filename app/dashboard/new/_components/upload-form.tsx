"use client";

interface UploadFormProps {
  onSubmit: (formData: FormData) => void;
}

export function UploadForm({ onSubmit }: UploadFormProps) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="title">강의 제목</label>
        <input id="title" name="title" type="text" required />
      </div>
      <div>
        <label htmlFor="audioFile">강의 녹음 파일</label>
        <input
          id="audioFile"
          name="audioFile"
          type="file"
          accept=".mp3,.mp4,audio/mpeg,video/mp4"
        />
        <p>mp3, mp4 파일 지원 (선택)</p>
      </div>
      <div>
        <label htmlFor="slideFile">강의자료 파일</label>
        <input
          id="slideFile"
          name="slideFile"
          type="file"
          accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
        />
        <p>PDF, PPT 파일 지원 (선택)</p>
      </div>
      <p>
        ※ 강의 녹음 파일 또는 강의자료 파일 중 하나는 반드시 업로드해야 합니다
      </p>
      <button type="submit">업로드</button>
    </form>
  );
}

