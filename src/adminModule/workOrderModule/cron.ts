var cron = require('node-cron');
import { updateWorkOrderStatus } from './workOrder.controller';

export const workOrderCron = cron.schedule('5 0 * * *', async () => {
    console.log('Segregation status Cron Started at', new Date());
    await updateWorkOrderStatus();
    console.log('done');
});