export class PurifierController {
    constructor() {
        this.devices = new Map()
    }

    ensureDevice(target) {
        if (!this.devices.has(target)) {
            this.devices.set(target, {
                isRunning: false,
                power: 0,
                filterHealth: 100,
                lastAction: 'Ініціалізація'
            })
        }

        return this.devices.get(target)
    }

    start(target, power = 60) {
        const device = this.ensureDevice(target)
        device.isRunning = true
        device.power = power
        device.lastAction = 'Запуск'

        return { target, ...device }
    }

    stop(target) {
        const device = this.ensureDevice(target)
        device.isRunning = false
        device.power = 0
        device.lastAction = 'Зупинка'

        return { target, ...device }
    }

    setPower(target, power) {
        const device = this.ensureDevice(target)
        device.power = power
        device.isRunning = power > 0
        device.lastAction = 'Зміна потужності'

        return { target, ...device }
    }

    resetFilter(target) {
        const device = this.ensureDevice(target)
        device.filterHealth = 100
        device.lastAction = 'Скидання фільтра'

        return { target, ...device }
    }

    getStates() {
        return Array.from(this.devices.entries()).map(([target, state]) => ({
            target,
            ...state
        }))
    }
}