const { test, expect } = require('@playwright/test');

test('JS-TC-01: Добавление товара Apple Juice в корзину и доступность кнопки Checkout', async ({ page }) => {
    // Открываем главную страницу каталога
    await page.goto('/#/');

    // Закрываем всплывающие баннеры
    await page.getByRole('button', { name: 'Close Welcome Banner' }).click();
    await page.getByRole('button', { name: 'dismiss cookie message' }).click();

    // Находим карточку товара "Apple Juice (1000ml)" и нажимаем "Add to Basket"
    const appleJuiceCard = page.locator('mat-card').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(appleJuiceCard).toBeVisible();

    const addToBasketBtn = appleJuiceCard.getByLabel('Add to Basket');
    await addToBasketBtn.click();

    // Дожидаемся всплывающего уведомления о добавлении, чтобы корзина точно обновилась
    await expect(page.getByText('Placed Apple Juice (1000ml) into basket.')).toBeVisible();

    // Переходим в корзину (нажимаем на кнопку "Your Basket" в шапке)
    const basketBtn = page.getByRole('button', { name: 'Show the shopping cart' });
    await basketBtn.click();

    // Проверяем, что произошел переход на страницу корзины
    await expect(page).toHaveURL(/.*#\/basket/);

    // Проверяем ожидаемый результат:
    // 1. В таблице есть строка с Apple Juice (1000ml)
    const basketRow = page.locator('mat-row').filter({ hasText: 'Apple Juice (1000ml)' });
    await expect(basketRow).toBeVisible();

    // 2. Проверяем, что в ячейке количества именно 1
    const quantityCell = basketRow.locator('.cdk-column-quantity');
    await expect(quantityCell).toHaveText('1');

    // 3. Кнопка Checkout активна (доступна для нажатия)
    const checkoutBtn = page.getByRole('button', { name: 'Checkout' });
    await expect(checkoutBtn).toBeVisible();
    await expect(checkoutBtn).toBeEnabled();
});