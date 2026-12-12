# adds up all positive numbers
def sum_array(arr):
    total = 0
    for i in range(len(arr)):
        if arr[i] > 0:
            total = total + arr[i]
    return total


data = [1, 2, 3, 4, 5]
result = sum_array(data)
print(result)