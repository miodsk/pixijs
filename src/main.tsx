import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { router } from './router'
import 'normalize.css'
import './tailwind.css'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'; // 强烈建议加上这个

// 1. 在组件外部创建实例，防止重渲染时丢失缓存
const queryClient = new QueryClient();

ReactDOM.createRoot(document.getElementById('root')!).render(
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />

            {/* 3. 调试工具（仅在开发环境下显示，默认在右下角） */}
            <ReactQueryDevtools initialIsOpen={false} />
        </QueryClientProvider>
)