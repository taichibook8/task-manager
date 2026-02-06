'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/lib/stores/authStore';
import { useLocaleStore } from '@/lib/stores/localeStore';
import { getTranslations } from '@/lib/i18n/translations';

export default function RegisterPage() {
    const router = useRouter();
    const { register, isLoading, error } = useAuthStore();
    const locale = useLocaleStore((s) => s.locale);
    const t = getTranslations(locale);

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [localError, setLocalError] = useState('');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLocalError('');

        if (password !== confirmPassword) {
            setLocalError(t.errorPasswordMismatch);
            return;
        }

        if (password.length < 8) {
            setLocalError(t.errorPasswordLength);
            return;
        }

        try {
            await register(email, password, name);
            router.push('/dashboard');
        } catch (err) {
            // エラーはstoreで管理
        }
    };

    const displayError = localError || error;

    return (
        <div className="w-full max-w-md">
            <div className="bg-white dark:bg-apple-gray-900 rounded-apple-lg shadow-apple-lg p-8 w-full dark:border dark:border-apple-gray-700">
                <h1 className="text-3xl font-bold text-apple-gray-900 dark:text-apple-gray-100 mb-2 text-center">
                    {t.signUpTitle}
                </h1>
                <p className="text-apple-gray-600 dark:text-apple-gray-400 mb-8 text-center">
                    {t.signUpSub}
                </p>

                {displayError && (
                    <div className="bg-apple-red/10 border border-apple-red text-apple-red px-4 py-3 rounded-apple mb-6">
                        {displayError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                            {t.nameOptional}
                        </label>
                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-apple focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                            placeholder={locale === 'ja' ? '田中太郎' : 'Name'}
                        />
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                            {t.email}
                        </label>
                        <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-apple focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                            placeholder="example@email.com"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                            {t.password}
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-apple focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                            placeholder={locale === 'ja' ? '8文字以上' : 'At least 8 characters'}
                        />
                    </div>

                    <div>
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-apple-gray-700 dark:text-apple-gray-300 mb-2">
                            {t.passwordConfirm}
                        </label>
                        <input
                            id="confirmPassword"
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-apple-gray-300 dark:border-apple-gray-600 dark:bg-apple-gray-700 dark:text-apple-gray-100 placeholder:dark:text-apple-gray-400 rounded-apple focus:outline-none focus:ring-2 focus:ring-apple-blue focus:border-transparent"
                            placeholder={locale === 'ja' ? 'パスワードを再入力' : 'Re-enter password'}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-apple-blue text-white py-3 px-4 rounded-apple font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                    >
                        {isLoading ? t.registering : t.registerButton}
                    </button>
                </form>

                <p className="mt-6 text-center text-apple-gray-600 dark:text-apple-gray-400">
                    {t.haveAccount}{' '}
                    <Link href="/login" className="text-apple-blue font-semibold hover:underline">
                        {t.login}
                    </Link>
                </p>
            </div>
        </div>
    );
}
