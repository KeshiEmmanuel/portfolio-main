import type { CSSProperties, ReactNode } from "react";
import {
  AiComposerScreen,
  AiInlineEditorScreen,
  AiToolMenuScreen,
  AiWritingAssistantScreen,
} from "./product-uis/WritingAssistantScreens";
import "./writing-assistant-page.css";

const cardStyle: CSSProperties = {
  alignItems: "center",
  borderColor: "var(--gray300)",
  borderRadius: "12px",
  borderStyle: "solid",
  borderWidth: "1px",
  boxSizing: "border-box",
  display: "flex",
  flex: 1,
  justifyContent: "center",
  overflow: "clip",
};

const WritingAssistantCard = ({
  children,
  height,
}: {
  children: ReactNode;
  height: number;
}) => (
  <div
    className="writing-assistant-card"
    style={{ ...cardStyle, height: `${height}px` }}
  >
    {children}
  </div>
);

const WritingAssistantPage = () => {
  return (
    <main className="writing-assistant-page">
      <div
        style={{
          alignItems: "end",
          backgroundColor: "#FFFFFF",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: 16,
          overflow: "clip",
          padding: "12px",
          width: "1440px",
        }}
      >
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            flexShrink: 0,
            gap: 16,
            height: "487px",
            justifyContent: "end",
          }}
        >
          <WritingAssistantCard height={480}>
            <AiToolMenuScreen />
          </WritingAssistantCard>
          <WritingAssistantCard height={480}>
            <AiComposerScreen />
          </WritingAssistantCard>
        </div>
        <div
          style={{
            alignItems: "start",
            alignSelf: "stretch",
            boxSizing: "border-box",
            display: "flex",
            gap: 16,
            justifyContent: "end",
          }}
        >
          <WritingAssistantCard height={519}>
            <AiInlineEditorScreen />
          </WritingAssistantCard>
          <WritingAssistantCard height={519}>
            <AiWritingAssistantScreen />
          </WritingAssistantCard>
        </div>
      </div>
    </main>
  );
};

export default WritingAssistantPage;
