const { test, expect } = require('@playwright/test');

test('JS-TC-02: Попытка уменьшения количества товара с 1 до 0', async ({ page }) => {

    // 1. Подготовка исходного состояния

    // Открываем каталог Juice Shop
    await page.goto('/#/');

    // Закрываем приветственное окно и уведомление о cookies
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Находим карточку Apple Juice и добавляем товар в корзину
    const product = page.locator('mat-card').filter({ hasText: 'Apple Juice (1000ml)' });
    await product.getByLabel('Add to Basket').click();

    // Дожидаемся уведомления об успешном добавлении товара
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();

    // Переходим в корзину и проверяем гостевой режим
    await page.getByRole('button', { name: 'Show the shopping cart' }).click();
    await expect(page).toHaveURL(/#\/basket/);
    await expect(page.getByRole('heading', { name: 'Your Basket (anonymous)' })).toBeVisible();

    // Находим строку товара, количество, цену, итоговую стоимость и кнопку Checkout
    const row = page.locator('mat-row').filter({ hasText: 'Apple Juice (1000ml)' });
    const quantity = row.locator('.mat-column-quantity .cell-initial-font');
    const price = row.locator('.mat-column-price');
    const totalPrice = page.locator('#price');
    const checkout = page.locator('#checkoutButton');

    // Проверяем исходное состояние корзины
    await expect(row).toBeVisible();
    await expect(quantity).toHaveText('1');
    await expect(price).toHaveText('1.99¤');
    await expect(totalPrice).toHaveText('Total Price: 1.99¤');
    await expect(checkout).toBeEnabled();


    // 2. Выполнение проверяемого действия

    // Нажимаем на кнопку уменьшения количества при количестве товара 1
    await row.locator('.fa-minus-square').click();


    // 3. Проверка ожидаемого результата

    // Проверяем, что товар остался в корзине (R1)
    await expect(row).toBeVisible();

    // Проверяем нижнюю границу допустимого количества товара
    await expect(quantity).toHaveText('1');

    // Проверяем, что цена и итоговая стоимость не изменились (R2)
    await expect(price).toHaveText('1.99¤');
    await expect(totalPrice).toHaveText('Total Price: 1.99¤');

    // Проверяем доступность оформления заказа (R1)
    await expect(checkout).toBeEnabled();
});
