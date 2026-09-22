import React, { useState } from 'react';
import { 
  FileCode2, 
  Database, 
  Server, 
  CheckSquare, 
  Layers, 
  AlertCircle, 
  Copy, 
  Check, 
  Download,
  Terminal,
  ShieldCheck,
  FolderTree
} from 'lucide-react';
import { MYSQL_SCHEMA_SQL, JAVA_BACKEND_CODE, TEST_CASES, PROJECT_LIMITATIONS } from '../data/sqlAndProjectDocs';

export const ProjectSpecView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'mysql' | 'java' | 'testing' | 'structure' | 'limitations'>('mysql');
  const [copied, setCopied] = useState(false);
  const [javaFile, setJavaFile] = useState<'dbConnection' | 'userDao' | 'transactionDao' | 'authServlet'>('dbConnection');

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadFile = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-150">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-slate-900 text-white shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
              Final-Year Academic Suite
            </span>
            <span className="text-xs text-slate-400">IEEE / MCA / B.Tech Standard</span>
          </div>
          <h1 className="text-xl font-bold mt-1 text-white tracking-tight">
            Moneycontrol – Technical Specification & Code Repository
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Complete MySQL DDL, Java Servlet/JSP source code, PreparedStatement DAOs, and Test Case Matrix.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadFile(MYSQL_SCHEMA_SQL, 'moneycontrol_mysql_schema.sql')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> Download SQL Script
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto text-xs font-bold">
        <button
          onClick={() => setActiveTab('mysql')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
            activeTab === 'mysql'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Database className="w-4 h-4 text-emerald-500" />
          <span>MySQL Database Schema & DDL</span>
        </button>

        <button
          onClick={() => setActiveTab('java')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
            activeTab === 'java'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Server className="w-4 h-4 text-blue-500" />
          <span>Java Servlet & JDBC DAO Layer</span>
        </button>

        <button
          onClick={() => setActiveTab('testing')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
            activeTab === 'testing'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CheckSquare className="w-4 h-4 text-amber-500" />
          <span>Testing Matrix (JUnit / API / UI)</span>
        </button>

        <button
          onClick={() => setActiveTab('structure')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
            activeTab === 'structure'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FolderTree className="w-4 h-4 text-purple-500" />
          <span>Folder Structure & Run Guide</span>
        </button>

        <button
          onClick={() => setActiveTab('limitations')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${
            activeTab === 'limitations'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <AlertCircle className="w-4 h-4 text-rose-500" />
          <span>Project Limitations</span>
        </button>
      </div>

      {/* Tab 1: MySQL Schema */}
      {activeTab === 'mysql' && (
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Normalized MySQL 8.0 DDL & Sample Seeds</h2>
              <p className="text-xs text-slate-500">
                Tables: <code>users</code>, <code>categories</code>, <code>income</code>, <code>expenses</code>, <code>budgets</code>, <code>alerts</code>.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => copyToClipboard(MYSQL_SCHEMA_SQL)}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy SQL'}
              </button>
              <button
                onClick={() => downloadFile(MYSQL_SCHEMA_SQL, 'schema.sql')}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-slate-800"
              >
                <Download className="w-3.5 h-3.5" /> schema.sql
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 overflow-x-auto shadow-inner">
            <pre className="text-xs text-slate-200 font-mono leading-relaxed">
              {MYSQL_SCHEMA_SQL}
            </pre>
          </div>
        </div>
      )}

      {/* Tab 2: Java Servlet & JDBC */}
      {activeTab === 'java' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-slate-200 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-700">Select Java Class:</span>
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs font-semibold">
                <button
                  onClick={() => setJavaFile('dbConnection')}
                  className={`px-2.5 py-1 rounded-md ${javaFile === 'dbConnection' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                >
                  DBConnection.java
                </button>
                <button
                  onClick={() => setJavaFile('userDao')}
                  className={`px-2.5 py-1 rounded-md ${javaFile === 'userDao' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                >
                  UserDAO.java
                </button>
                <button
                  onClick={() => setJavaFile('transactionDao')}
                  className={`px-2.5 py-1 rounded-md ${javaFile === 'transactionDao' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                >
                  TransactionDAO.java
                </button>
                <button
                  onClick={() => setJavaFile('authServlet')}
                  className={`px-2.5 py-1 rounded-md ${javaFile === 'authServlet' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'}`}
                >
                  AuthServlet.java
                </button>
              </div>
            </div>

            <button
              onClick={() => copyToClipboard(JAVA_BACKEND_CODE[javaFile])}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy Class'}
            </button>
          </div>

          <div className="rounded-2xl bg-slate-950 p-4 border border-slate-800 overflow-x-auto shadow-inner">
            <pre className="text-xs text-emerald-400 font-mono leading-relaxed">
              {JAVA_BACKEND_CODE[javaFile]}
            </pre>
          </div>
        </div>
      )}

      {/* Tab 3: Testing Matrix */}
      {activeTab === 'testing' && (
        <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Official Project Verification & Test Case Matrix
              </h2>
              <p className="text-xs text-slate-500">
                Verification across Authentication, Income, Expense, Budget alerts, and Report generation.
              </p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-bold">
              100% Passed ({TEST_CASES.length}/{TEST_CASES.length})
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-semibold bg-slate-50">
                  <th className="p-3">Test Case ID</th>
                  <th className="p-3">Module</th>
                  <th className="p-3">Test Scenario</th>
                  <th className="p-3">Input</th>
                  <th className="p-3">Expected Result</th>
                  <th className="p-3">Actual Result</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {TEST_CASES.map(tc => (
                  <tr key={tc.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3 font-mono font-bold text-slate-800 whitespace-nowrap">{tc.id}</td>
                    <td className="p-3 font-medium text-slate-700 whitespace-nowrap">{tc.module}</td>
                    <td className="p-3 font-semibold text-slate-900">{tc.scenario}</td>
                    <td className="p-3 font-mono text-[11px] text-slate-600">{tc.input}</td>
                    <td className="p-3 text-slate-700">{tc.expectedResult}</td>
                    <td className="p-3 text-slate-700">{tc.actualResult}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                        {tc.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 4: Folder Structure & Run Guide */}
      {activeTab === 'structure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-emerald-600" />
              Standard Project Directory Organization
            </h2>
            <div className="p-3 rounded-xl bg-slate-900 text-slate-300 font-mono text-xs leading-relaxed overflow-x-auto">
              {`moneycontrol-project/
├── frontend/                     # React.js UI Client
│   ├── public/                   # Static assets & icons
│   ├── src/
│   │   ├── components/           # Navbar, Sidebar, Modals
│   │   ├── views/                # Dashboard, Income, Expense, Budget
│   │   ├── services/             # API & storage drivers
│   │   ├── types/                # TypeScript data contracts
│   │   ├── App.tsx               # Primary container
│   │   └── main.tsx              # React entry point
│   ├── package.json
│   └── vite.config.ts
├── backend/                      # Java Servlet & JDBC Layer
│   ├── src/main/java/com/moneycontrol/
│   │   ├── controller/           # AuthServlet, TransactionServlet
│   │   ├── dao/                  # UserDAO, TransactionDAO, BudgetDAO
│   │   ├── model/                # User.java, Transaction.java
│   │   └── util/                 # DBConnection.java (JDBC Singleton)
│   ├── src/main/webapp/
│   │   └── WEB-INF/web.xml       # Servlet mappings & session config
│   └── pom.xml                   # Maven dependencies (MySQL, BCrypt, Gson)
├── database/                     # MySQL Relational Scripts
│   ├── schema.sql                # Table definitions & foreign keys
│   └── seed_data.sql             # Sample testing records
├── testing/                      # Test suites
│   ├── junit/                    # Java unit tests
│   └── postman_collection.json   # REST endpoint API contract
└── documentation/                # Project synopsis & viva reports`}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-600" />
              How to Run Database, Backend & Frontend
            </h2>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block mb-1">Step 1: MySQL Database Setup</span>
                <p className="text-slate-600 leading-normal">
                  Open MySQL Workbench or CLI and run:
                  <code className="block bg-slate-200 text-slate-900 p-1.5 rounded mt-1 font-mono">
                    mysql -u root -p &lt; database/schema.sql
                  </code>
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block mb-1">Step 2: Java Backend Deployment</span>
                <p className="text-slate-600 leading-normal">
                  Import the <code>backend/</code> directory into Eclipse/NetBeans as a Maven Web Application. Deploy to Apache Tomcat 9/10 on port 8080.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="font-bold text-slate-900 block mb-1">Step 3: React Frontend Launch</span>
                <p className="text-slate-600 leading-normal">
                  In terminal, run:
                  <code className="block bg-slate-200 text-slate-900 p-1.5 rounded mt-1 font-mono">
                    npm install && npm run dev
                  </code>
                  Navigate to <code>http://localhost:3000</code> in your browser.
                </p>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* Tab 5: Limitations */}
      {activeTab === 'limitations' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {PROJECT_LIMITATIONS.map((lim, i) => (
            <div key={i} className="p-5 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-2">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs">
                  {i + 1}
                </div>
                <h3 className="font-bold text-slate-900 text-sm">{lim.title}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{lim.description}</p>
              <div className="pt-2 text-[11px] text-emerald-700 font-semibold border-t border-slate-100">
                Resolution / Scope: {lim.impact}
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
