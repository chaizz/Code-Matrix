import React, { useEffect, useState } from 'react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { VSCodeButton, VSCodeProgressRing, VSCodeDataGrid, VSCodeDataGridRow, VSCodeDataGridCell } from '@vscode/webview-ui-toolkit/react';

ChartJS.register(ArcElement, Tooltip, Legend);

interface LanguageStats {
    name: string;
    files: number;
    lines: number;
    code: number;
    comments: number;
    blanks: number;
}

interface StatsData {
    files: number;
    lines: number;
    code: number;
    comments: number;
    blanks: number;
    languages: LanguageStats[];
}

const vscode = acquireVsCodeApi();

export const App = () => {
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState<StatsData | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const handleMessage = (event: MessageEvent) => {
            const message = event.data;
            switch (message.type) {
                case 'loading':
                    setLoading(true);
                    setError(null);
                    break;
                case 'stats':
                    setLoading(false);
                    setStats(message.data);
                    break;
                case 'error':
                    setLoading(false);
                    setError(message.message);
                    break;
            }
        };

        window.addEventListener('message', handleMessage);
        
        // Initial refresh
        vscode.postMessage({ type: 'refresh' });

        return () => window.removeEventListener('message', handleMessage);
    }, []);

    const handleRefresh = () => {
        vscode.postMessage({ type: 'refresh' });
    };

    const chartData = stats ? {
        labels: stats.languages.map(l => l.name),
        datasets: [
            {
                data: stats.languages.map(l => l.code),
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0',
                    '#9966FF',
                    '#FF9F40',
                    '#C9CBCF',
                    '#7BC225',
                    '#E63946',
                    '#F1FAEE'
                ],
                borderColor: 'var(--vscode-editor-background)',
                borderWidth: 2,
            },
        ],
    } : null;

    return (
        <div style={{ padding: '20px', color: 'var(--vscode-foreground)', fontFamily: 'var(--vscode-font-family)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2 style={{ fontWeight: 'normal' }}>Code Matrix Dashboard</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <VSCodeButton onClick={handleRefresh} disabled={loading}>
                        Refresh
                    </VSCodeButton>
                    <VSCodeButton onClick={() => vscode.postMessage({ type: 'exportMarkdown', data: stats })} disabled={loading || !stats}>
                        Export MD
                    </VSCodeButton>
                    <VSCodeButton onClick={() => vscode.postMessage({ type: 'exportCSV', data: stats })} disabled={loading || !stats}>
                        Export CSV
                    </VSCodeButton>
                </div>
            </div>

            {loading && (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '20px' }}>
                    <VSCodeProgressRing />
                </div>
            )}

            {error && <div style={{ color: 'var(--vscode-errorForeground)' }}>Error: {error}</div>}

            {stats && !loading && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                    {/* Summary Cards */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px' }}>
                        <Card title="Files" value={stats.files} />
                        <Card title="Total Lines" value={stats.lines} />
                        <Card title="Code" value={stats.code} />
                        <Card title="Comments" value={stats.comments} />
                        <Card title="Blanks" value={stats.blanks} />
                    </div>

                    {/* Chart */}
                    <div style={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                        {chartData && <Pie data={chartData} options={{ maintainAspectRatio: false }} />}
                    </div>

                    {/* Language Table */}
                    <div style={{ marginTop: '20px' }}>
                        <h3>Language Breakdown</h3>
                        <table style={{ width: '100%', borderCollapse: 'collapse', color: 'var(--vscode-foreground)' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--vscode-panel-border)' }}>
                                    <th style={{ textAlign: 'left', padding: '8px' }}>Language</th>
                                    <th style={{ textAlign: 'right', padding: '8px' }}>Files</th>
                                    <th style={{ textAlign: 'right', padding: '8px' }}>Code</th>
                                    <th style={{ textAlign: 'right', padding: '8px' }}>Comments</th>
                                    <th style={{ textAlign: 'right', padding: '8px' }}>Blanks</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stats.languages.sort((a, b) => b.code - a.code).map((lang) => (
                                    <tr key={lang.name} style={{ borderBottom: '1px solid var(--vscode-panel-border)' }}>
                                        <td style={{ padding: '8px' }}>{lang.name}</td>
                                        <td style={{ textAlign: 'right', padding: '8px' }}>{lang.files}</td>
                                        <td style={{ textAlign: 'right', padding: '8px' }}>{lang.code}</td>
                                        <td style={{ textAlign: 'right', padding: '8px' }}>{lang.comments}</td>
                                        <td style={{ textAlign: 'right', padding: '8px' }}>{lang.blanks}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

const Card = ({ title, value }: { title: string, value: number }) => (
    <div style={{ 
        background: 'var(--vscode-editor-background)', 
        padding: '15px', 
        borderRadius: '5px',
        border: '1px solid var(--vscode-widget-border)',
        textAlign: 'center'
    }}>
        <div style={{ fontSize: '0.9em', opacity: 0.8 }}>{title}</div>
        <div style={{ fontSize: '1.5em', fontWeight: 'bold' }}>{value.toLocaleString()}</div>
    </div>
);
