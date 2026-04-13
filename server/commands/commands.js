class BasePurifierCommand {
    constructor(controller, target) {
        this.controller = controller
        this.target = target
    }

    getPayload() {
        return {}
    }

    buildResult(result) {
        return {
            type: this.type,
            target: this.target,
            payload: this.getPayload(),
            result,
            executedAt: new Date().toISOString()
        }
    }
}

export class StartPurifierCommand extends BasePurifierCommand {
    constructor(controller, target, power = 60) {
        super(controller, target)
        this.power = power
        this.type = 'START_PURIFIER'
    }

    getPayload() {
        return { power: this.power }
    }

    execute() {
        return this.buildResult(this.controller.start(this.target, this.power))
    }
}

export class StopPurifierCommand extends BasePurifierCommand {
    constructor(controller, target) {
        super(controller, target)
        this.type = 'STOP_PURIFIER'
    }

    execute() {
        return this.buildResult(this.controller.stop(this.target))
    }
}

export class SetPowerCommand extends BasePurifierCommand {
    constructor(controller, target, power) {
        super(controller, target)
        this.power = power
        this.type = 'SET_POWER'
    }

    getPayload() {
        return { power: this.power }
    }

    execute() {
        return this.buildResult(this.controller.setPower(this.target, this.power))
    }
}

export class ResetFilterCommand extends BasePurifierCommand {
    constructor(controller, target) {
        super(controller, target)
        this.type = 'RESET_FILTER'
    }

    execute() {
        return this.buildResult(this.controller.resetFilter(this.target))
    }
}