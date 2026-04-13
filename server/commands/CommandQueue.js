export class CommandQueue {
    constructor() {
        this.queue = []
        this.history = []
    }

    add(command) {
        this.queue.push(command)
        return this.getQueue()
    }

    executeNext() {
        if (this.queue.length === 0) {
            return null
        }

        const command = this.queue.shift()
        const result = command.execute()
        this.history.unshift(result)
        return result
    }

    executeAll() {
        const results = []

        while (this.queue.length > 0) {
            results.push(this.executeNext())
        }

        return results
    }

    getQueue() {
        return this.queue.map((command, index) => ({
            id: index + 1,
            type: command.type,
            target: command.target,
            payload: command.getPayload()
        }))
    }

    getHistory() {
        return this.history
    }
}