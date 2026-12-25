import jwt from 'jsonwebtoken'
import userModel from '../models/user.model.js'
import { config } from '../config/config.js'

function getTokenFromRequest(req) {
    const authorization = req.get('authorization')
    const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1]
    if (bearerToken) {
        return bearerToken.trim()
    }

    const tokenCookie = req.headers.cookie
        ?.split(';')
        .map((cookie) => cookie.trim())
        .find((cookie) => cookie.startsWith('token='))

    return tokenCookie?.slice('token='.length)
}

export async function requireAuth(req, res, next) {
    const token = getTokenFromRequest(req)
    if (!token) {
        return res.status(401).json({ message: 'Authentication required' })
    }

    let payload
    try {
        payload = jwt.verify(token, config.JWT_SECRET, { algorithms: ['HS256'] })
    } catch (error) {
        if (error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({ message: 'Invalid or expired token' })
        }

        console.error(error)
        return res.status(500).json({ message: 'Unable to authenticate request' })
    }

    if (!payload || typeof payload !== 'object' || typeof payload.id !== 'string') {
        return res.status(401).json({ message: 'Invalid token payload' })
    }

    try {
        const user = await userModel.findById(payload.id).select('-password')
        if (!user) {
            return res.status(401).json({ message: 'User no longer exists' })
        }

        req.user = user
        return next()
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: 'Unable to authenticate request' })
    }
}
