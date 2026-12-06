const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export async function request(path, options = {}) {
    const res = await fetch(baseUrl + path, {
        ...options,
        headers: {
            'Content-Type' : 'application/json',
            ...options.headers
        },
        body: options.body ? JSON.stringify(options.body) : undefined,
    });

    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.message);
    }
    return data;
}
