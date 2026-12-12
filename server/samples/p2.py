# returns the sum of the numbers above zero
def add_all(nums):
    s = 0
    for j in range(len(nums)):
        if nums[j] > 0:
            s = s + nums[j]
    return s


values = [1, 2, 3, 4, 5]
answer = add_all(values)
print(answer)