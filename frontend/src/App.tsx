import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CreateAgent from './pages/CreateAgent'
import EditAgent from './pages/EditAgent'
import VersionHistory from './pages/VersionHistory'
import PromptEditor from './pages/PromptEditor'
import LLMConfig from './pages/LLMConfig'
import InputSchemaEditor from './pages/InputSchemaEditor'
import OutputSchemaEditor from './pages/OutputSchemaEditor'
import ExampleManager from './pages/ExampleManager'
import TestExecution from './pages/TestExecution'
import ExecutionLogs from './pages/ExecutionLogs'
import VersionCompare from './pages/VersionCompare'
import PromptList from './pages/PromptList'
import CreatePrompt from './pages/CreatePrompt'
import EditPrompt from './pages/EditPrompt'
import TestPrompt from './pages/TestPrompt'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="agents/new" element={<CreateAgent />} />
          <Route path="agents/:agentId" element={<EditAgent />} />
          <Route path="agents/:agentId/versions" element={<VersionHistory />} />
          <Route path="agents/:agentId/compare" element={<VersionCompare />} />
          <Route path="agents/:agentId/versions/:versionId/prompt" element={<PromptEditor />} />
          <Route path="agents/:agentId/versions/:versionId/llm" element={<LLMConfig />} />
          <Route path="agents/:agentId/versions/:versionId/input-schema" element={<InputSchemaEditor />} />
          <Route path="agents/:agentId/versions/:versionId/output-schema" element={<OutputSchemaEditor />} />
          <Route path="agents/:agentId/versions/:versionId/examples" element={<ExampleManager />} />
          <Route path="agents/:agentId/test" element={<TestExecution />} />
          <Route path="agents/:agentId/logs" element={<ExecutionLogs />} />
          <Route path="prompts" element={<PromptList />} />
          <Route path="prompts/new" element={<CreatePrompt />} />
          <Route path="prompts/:id" element={<EditPrompt />} />
          <Route path="prompts/:id/test" element={<TestPrompt />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
